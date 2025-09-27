"""
Rate limiting utility for API endpoints
Provides configurable rate limiting with different strategies and storage backends
"""

import time
import json
import logging
from typing import Dict, Optional, Tuple, Any
from functools import wraps
from collections import defaultdict, deque
from threading import Lock
import hashlib

logger = logging.getLogger(__name__)


class RateLimitExceeded(Exception):
    """Exception raised when rate limit is exceeded"""
    def __init__(self, message: str, retry_after: int = None):
        super().__init__(message)
        self.retry_after = retry_after


class TokenBucket:
    """Token bucket algorithm implementation for rate limiting"""
    
    def __init__(self, capacity: int, refill_rate: float):
        self.capacity = capacity
        self.tokens = capacity
        self.refill_rate = refill_rate
        self.last_refill = time.time()
        self.lock = Lock()
    
    def consume(self, tokens: int = 1) -> bool:
        """Try to consume tokens from the bucket"""
        with self.lock:
            now = time.time()
            # Add tokens based on time elapsed
            elapsed = now - self.last_refill
            self.tokens = min(self.capacity, self.tokens + elapsed * self.refill_rate)
            self.last_refill = now
            
            if self.tokens >= tokens:
                self.tokens -= tokens
                return True
            return False
    
    def time_until_available(self, tokens: int = 1) -> float:
        """Calculate time until enough tokens are available"""
        with self.lock:
            if self.tokens >= tokens:
                return 0
            needed_tokens = tokens - self.tokens
            return needed_tokens / self.refill_rate


class SlidingWindowCounter:
    """Sliding window counter for rate limiting"""
    
    def __init__(self, window_size: int, max_requests: int):
        self.window_size = window_size
        self.max_requests = max_requests
        self.requests = deque()
        self.lock = Lock()
    
    def is_allowed(self) -> Tuple[bool, Optional[int]]:
        """Check if request is allowed and return retry_after if not"""
        with self.lock:
            now = time.time()
            
            # Remove old requests outside the window
            while self.requests and self.requests[0] <= now - self.window_size:
                self.requests.popleft()
            
            if len(self.requests) < self.max_requests:
                self.requests.append(now)
                return True, None
            else:
                # Calculate retry_after based on oldest request
                oldest_request = self.requests[0]
                retry_after = int(oldest_request + self.window_size - now) + 1
                return False, retry_after


class RateLimiter:
    """Main rate limiter class with multiple strategies"""
    
    def __init__(self):
        self.buckets: Dict[str, TokenBucket] = {}
        self.counters: Dict[str, SlidingWindowCounter] = {}
        self.lock = Lock()
    
    def _get_client_key(self, identifier: str, endpoint: str = None) -> str:
        """Generate a unique key for client identification"""
        key_parts = [identifier]
        if endpoint:
            key_parts.append(endpoint)
        return hashlib.md5(":".join(key_parts).encode()).hexdigest()
    
    def check_rate_limit_token_bucket(
        self, 
        identifier: str, 
        capacity: int = 100, 
        refill_rate: float = 10.0,
        endpoint: str = None
    ) -> Tuple[bool, Optional[int]]:
        """Check rate limit using token bucket algorithm"""
        key = self._get_client_key(identifier, endpoint)
        
        with self.lock:
            if key not in self.buckets:
                self.buckets[key] = TokenBucket(capacity, refill_rate)
        
        bucket = self.buckets[key]
        if bucket.consume():
            return True, None
        else:
            retry_after = int(bucket.time_until_available()) + 1
            return False, retry_after
    
    def check_rate_limit_sliding_window(
        self, 
        identifier: str, 
        window_size: int = 3600, 
        max_requests: int = 1000,
        endpoint: str = None
    ) -> Tuple[bool, Optional[int]]:
        """Check rate limit using sliding window counter"""
        key = self._get_client_key(identifier, endpoint)
        
        with self.lock:
            if key not in self.counters:
                self.counters[key] = SlidingWindowCounter(window_size, max_requests)
        
        counter = self.counters[key]
        return counter.is_allowed()
    
    def cleanup_old_entries(self):
        """Clean up old entries to prevent memory leaks"""
        current_time = time.time()
        
        with self.lock:
            # Clean up token buckets that haven't been used recently
            keys_to_remove = []
            for key, bucket in self.buckets.items():
                if current_time - bucket.last_refill > 3600:  # 1 hour
                    keys_to_remove.append(key)
            
            for key in keys_to_remove:
                del self.buckets[key]
            
            # Clean up sliding window counters
            keys_to_remove = []
            for key, counter in self.counters.items():
                if not counter.requests or current_time - counter.requests[-1] > counter.window_size * 2:
                    keys_to_remove.append(key)
            
            for key in keys_to_remove:
                del self.counters[key]


# Global rate limiter instance
rate_limiter = RateLimiter()


def rate_limit(
    strategy: str = "token_bucket",
    identifier_func: callable = None,
    capacity: int = 100,
    refill_rate: float = 10.0,
    window_size: int = 3600,
    max_requests: int = 1000,
    endpoint_specific: bool = True
):
    """
    Decorator for rate limiting API endpoints
    
    Args:
        strategy: "token_bucket" or "sliding_window"
        identifier_func: Function to extract client identifier from request
        capacity: Token bucket capacity (for token_bucket strategy)
        refill_rate: Token refill rate per second (for token_bucket strategy)
        window_size: Window size in seconds (for sliding_window strategy)
        max_requests: Max requests per window (for sliding_window strategy)
        endpoint_specific: Whether to apply limits per endpoint
    """
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            # Extract identifier (this would need to be adapted based on your framework)
            if identifier_func:
                identifier = identifier_func(*args, **kwargs)
            else:
                # Default: use IP address or user ID if available
                identifier = "default_client"  # This should be replaced with actual client identification
            
            endpoint = func.__name__ if endpoint_specific else None
            
            # Check rate limit based on strategy
            if strategy == "token_bucket":
                allowed, retry_after = rate_limiter.check_rate_limit_token_bucket(
                    identifier, capacity, refill_rate, endpoint
                )
            elif strategy == "sliding_window":
                allowed, retry_after = rate_limiter.check_rate_limit_sliding_window(
                    identifier, window_size, max_requests, endpoint
                )
            else:
                raise ValueError(f"Unknown rate limiting strategy: {strategy}")
            
            if not allowed:
                logger.warning(f"Rate limit exceeded for {identifier} on {endpoint or 'global'}")
                raise RateLimitExceeded(
                    f"Rate limit exceeded. Try again in {retry_after} seconds.",
                    retry_after
                )
            
            return func(*args, **kwargs)
        return wrapper
    return decorator


def get_client_identifier(request) -> str:
    """
    Extract client identifier from request
    This should be customized based on your web framework
    """
    # Priority order: User ID > API Key > IP Address
    if hasattr(request, 'user') and request.user and hasattr(request.user, 'id'):
        return f"user:{request.user.id}"
    elif hasattr(request, 'headers') and 'X-API-Key' in request.headers:
        return f"api_key:{request.headers['X-API-Key']}"
    elif hasattr(request, 'remote_addr'):
        return f"ip:{request.remote_addr}"
    else:
        return "anonymous"


# Rate limiting configurations for different endpoint types
RATE_LIMIT_CONFIGS = {
    "free_tier": {
        "strategy": "sliding_window",
        "window_size": 3600,  # 1 hour
        "max_requests": 100,  # 100 requests per hour
    },
    "premium_tier": {
        "strategy": "sliding_window", 
        "window_size": 3600,  # 1 hour
        "max_requests": 1000,  # 1000 requests per hour
    },
    "heavy_computation": {
        "strategy": "token_bucket",
        "capacity": 10,  # 10 tokens
        "refill_rate": 0.1,  # 1 token per 10 seconds
    },
    "light_computation": {
        "strategy": "token_bucket",
        "capacity": 50,  # 50 tokens
        "refill_rate": 5.0,  # 5 tokens per second
    }
}


def apply_rate_limit_config(config_name: str, identifier_func: callable = None):
    """Apply predefined rate limit configuration"""
    if config_name not in RATE_LIMIT_CONFIGS:
        raise ValueError(f"Unknown rate limit configuration: {config_name}")
    
    config = RATE_LIMIT_CONFIGS[config_name]
    return rate_limit(identifier_func=identifier_func, **config)