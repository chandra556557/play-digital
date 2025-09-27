"""
Input validation utilities for SEO services
"""
import re
from typing import Any, Dict, List, Optional, Union
from urllib.parse import urlparse
import logging

logger = logging.getLogger(__name__)

class ValidationError(Exception):
    """Custom exception for validation errors"""
    pass

class InputValidator:
    """Utility class for input validation"""
    
    # Common patterns
    URL_PATTERN = re.compile(
        r'^https?://'  # http:// or https://
        r'(?:(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z]{2,6}\.?|'  # domain...
        r'localhost|'  # localhost...
        r'\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})'  # ...or ip
        r'(?::\d+)?'  # optional port
        r'(?:/?|[/?]\S+)$', re.IGNORECASE)
    
    DOMAIN_PATTERN = re.compile(
        r'^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$'
    )
    
    EMAIL_PATTERN = re.compile(
        r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    )
    
    @staticmethod
    def validate_url(url: str, allow_relative: bool = False) -> str:
        """
        Validate and normalize URL
        
        Args:
            url: URL to validate
            allow_relative: Whether to allow relative URLs
            
        Returns:
            Normalized URL
            
        Raises:
            ValidationError: If URL is invalid
        """
        if not url or not isinstance(url, str):
            raise ValidationError("URL must be a non-empty string")
        
        url = url.strip()
        
        # Handle relative URLs
        if allow_relative and not url.startswith(('http://', 'https://')):
            if url.startswith('//'):
                url = 'https:' + url
            elif url.startswith('/'):
                raise ValidationError("Relative URLs starting with '/' require a base domain")
            else:
                url = 'https://' + url
        
        # Add protocol if missing
        if not url.startswith(('http://', 'https://')):
            url = 'https://' + url
        
        # Validate URL format
        if not InputValidator.URL_PATTERN.match(url):
            raise ValidationError(f"Invalid URL format: {url}")
        
        # Additional URL validation
        try:
            parsed = urlparse(url)
            if not parsed.netloc:
                raise ValidationError("URL must have a valid domain")
            
            # Check for suspicious characters
            if any(char in url for char in ['<', '>', '"', "'", '`']):
                raise ValidationError("URL contains invalid characters")
                
        except Exception as e:
            raise ValidationError(f"URL validation failed: {str(e)}")
        
        return url
    
    @staticmethod
    def validate_domain(domain: str) -> str:
        """
        Validate domain name
        
        Args:
            domain: Domain to validate
            
        Returns:
            Normalized domain
            
        Raises:
            ValidationError: If domain is invalid
        """
        if not domain or not isinstance(domain, str):
            raise ValidationError("Domain must be a non-empty string")
        
        domain = domain.strip().lower()
        
        # Remove protocol if present
        if domain.startswith(('http://', 'https://')):
            domain = urlparse(domain).netloc
        
        # Remove www prefix
        if domain.startswith('www.'):
            domain = domain[4:]
        
        # Validate domain format
        if not InputValidator.DOMAIN_PATTERN.match(domain):
            raise ValidationError(f"Invalid domain format: {domain}")
        
        # Check length
        if len(domain) > 253:
            raise ValidationError("Domain name too long")
        
        return domain
    
    @staticmethod
    def validate_keyword(keyword: str, max_length: int = 100) -> str:
        """
        Validate keyword input
        
        Args:
            keyword: Keyword to validate
            max_length: Maximum allowed length
            
        Returns:
            Normalized keyword
            
        Raises:
            ValidationError: If keyword is invalid
        """
        if not keyword or not isinstance(keyword, str):
            raise ValidationError("Keyword must be a non-empty string")
        
        keyword = keyword.strip()
        
        if len(keyword) == 0:
            raise ValidationError("Keyword cannot be empty")
        
        if len(keyword) > max_length:
            raise ValidationError(f"Keyword too long (max {max_length} characters)")
        
        # Check for suspicious characters
        if any(char in keyword for char in ['<', '>', '"', "'", '`', ';', '--']):
            raise ValidationError("Keyword contains invalid characters")
        
        return keyword
    
    @staticmethod
    def validate_email(email: str) -> str:
        """
        Validate email address
        
        Args:
            email: Email to validate
            
        Returns:
            Normalized email
            
        Raises:
            ValidationError: If email is invalid
        """
        if not email or not isinstance(email, str):
            raise ValidationError("Email must be a non-empty string")
        
        email = email.strip().lower()
        
        if not InputValidator.EMAIL_PATTERN.match(email):
            raise ValidationError(f"Invalid email format: {email}")
        
        return email
    
    @staticmethod
    def validate_numeric(value: Any, min_val: Optional[float] = None, 
                        max_val: Optional[float] = None, 
                        allow_none: bool = False) -> Optional[float]:
        """
        Validate numeric input
        
        Args:
            value: Value to validate
            min_val: Minimum allowed value
            max_val: Maximum allowed value
            allow_none: Whether None is allowed
            
        Returns:
            Validated numeric value
            
        Raises:
            ValidationError: If value is invalid
        """
        if value is None:
            if allow_none:
                return None
            raise ValidationError("Value cannot be None")
        
        try:
            num_val = float(value)
        except (ValueError, TypeError):
            raise ValidationError(f"Value must be numeric: {value}")
        
        if min_val is not None and num_val < min_val:
            raise ValidationError(f"Value must be >= {min_val}")
        
        if max_val is not None and num_val > max_val:
            raise ValidationError(f"Value must be <= {max_val}")
        
        return num_val
    
    @staticmethod
    def validate_string_length(value: str, min_length: int = 0, 
                              max_length: int = 1000) -> str:
        """
        Validate string length
        
        Args:
            value: String to validate
            min_length: Minimum length
            max_length: Maximum length
            
        Returns:
            Validated string
            
        Raises:
            ValidationError: If string length is invalid
        """
        if not isinstance(value, str):
            raise ValidationError("Value must be a string")
        
        if len(value) < min_length:
            raise ValidationError(f"String too short (min {min_length} characters)")
        
        if len(value) > max_length:
            raise ValidationError(f"String too long (max {max_length} characters)")
        
        return value
    
    @staticmethod
    def sanitize_sql_input(value: str) -> str:
        """
        Sanitize input to prevent SQL injection
        
        Args:
            value: Input to sanitize
            
        Returns:
            Sanitized input
        """
        if not isinstance(value, str):
            return str(value)
        
        # Remove or escape dangerous SQL characters
        dangerous_chars = {
            "'": "''",  # Escape single quotes
            ";": "",    # Remove semicolons
            "--": "",   # Remove SQL comments
            "/*": "",   # Remove SQL comments
            "*/": "",   # Remove SQL comments
            "xp_": "",  # Remove extended procedures
            "sp_": "",  # Remove stored procedures
        }
        
        sanitized = value
        for char, replacement in dangerous_chars.items():
            sanitized = sanitized.replace(char, replacement)
        
        return sanitized
    
    @staticmethod
    def validate_data_dict(data: Dict[str, Any], required_fields: List[str], 
                          optional_fields: List[str] = None) -> Dict[str, Any]:
        """
        Validate dictionary data structure
        
        Args:
            data: Data dictionary to validate
            required_fields: List of required field names
            optional_fields: List of optional field names
            
        Returns:
            Validated data dictionary
            
        Raises:
            ValidationError: If data structure is invalid
        """
        if not isinstance(data, dict):
            raise ValidationError("Data must be a dictionary")
        
        # Check required fields
        missing_fields = [field for field in required_fields if field not in data]
        if missing_fields:
            raise ValidationError(f"Missing required fields: {missing_fields}")
        
        # Check for unexpected fields
        allowed_fields = set(required_fields)
        if optional_fields:
            allowed_fields.update(optional_fields)
        
        unexpected_fields = [field for field in data.keys() if field not in allowed_fields]
        if unexpected_fields:
            logger.warning(f"Unexpected fields in data: {unexpected_fields}")
        
        return data

def validate_seo_data(data: Dict[str, Any], data_type: str) -> Dict[str, Any]:
    """
    Validate SEO data based on type
    
    Args:
        data: Data to validate
        data_type: Type of SEO data (keyword_performance, content_optimization, etc.)
        
    Returns:
        Validated data
        
    Raises:
        ValidationError: If data is invalid
    """
    validator = InputValidator()
    
    if data_type == 'keyword_performance':
        required_fields = ['keyword', 'domain']
        optional_fields = ['search_volume', 'difficulty', 'cpc', 'ranking_position', 
                          'organic_traffic', 'conversion_rate', 'page_url']
        
        validated_data = validator.validate_data_dict(data, required_fields, optional_fields)
        
        # Validate specific fields
        validated_data['keyword'] = validator.validate_keyword(validated_data['keyword'])
        validated_data['domain'] = validator.validate_domain(validated_data['domain'])
        
        if 'page_url' in validated_data and validated_data['page_url']:
            validated_data['page_url'] = validator.validate_url(validated_data['page_url'])
        
        # Validate numeric fields
        numeric_fields = ['search_volume', 'difficulty', 'cpc', 'ranking_position', 
                         'organic_traffic', 'conversion_rate']
        for field in numeric_fields:
            if field in validated_data and validated_data[field] is not None:
                validated_data[field] = validator.validate_numeric(
                    validated_data[field], min_val=0, allow_none=True
                )
    
    elif data_type == 'content_optimization':
        required_fields = ['url', 'target_keyword']
        optional_fields = ['content_score', 'word_count', 'keyword_density',
                          'title_optimization', 'h1_optimization', 'meta_optimization',
                          'internal_links', 'external_links', 'page_speed', 'mobile_friendly']
        
        validated_data = validator.validate_data_dict(data, required_fields, optional_fields)
        
        # Validate specific fields
        validated_data['url'] = validator.validate_url(validated_data['url'])
        validated_data['target_keyword'] = validator.validate_keyword(validated_data['target_keyword'])
        
        # Validate numeric fields
        numeric_fields = ['content_score', 'word_count', 'keyword_density',
                         'internal_links', 'external_links', 'page_speed']
        for field in numeric_fields:
            if field in validated_data and validated_data[field] is not None:
                validated_data[field] = validator.validate_numeric(
                    validated_data[field], min_val=0, allow_none=True
                )
    
    elif data_type == 'backlink_analysis':
        required_fields = ['domain']
        optional_fields = ['total_backlinks', 'referring_domains', 'domain_authority',
                          'backlink_health', 'anchor_text_diversity', 'spam_score']
        
        validated_data = validator.validate_data_dict(data, required_fields, optional_fields)
        
        # Validate specific fields
        validated_data['domain'] = validator.validate_domain(validated_data['domain'])
        
        # Validate numeric fields
        numeric_fields = ['total_backlinks', 'referring_domains', 'domain_authority',
                         'backlink_health', 'anchor_text_diversity', 'spam_score']
        for field in numeric_fields:
            if field in validated_data and validated_data[field] is not None:
                validated_data[field] = validator.validate_numeric(
                    validated_data[field], min_val=0, allow_none=True
                )
    
    elif data_type == 'technical_seo':
        required_fields = ['url']
        optional_fields = ['technical_score', 'page_speed_score', 'mobile_score',
                          'security_score', 'accessibility_score', 'structured_data_score']
        
        validated_data = validator.validate_data_dict(data, required_fields, optional_fields)
        
        # Validate specific fields
        validated_data['url'] = validator.validate_url(validated_data['url'])
        
        # Validate numeric fields (scores should be 0-100)
        score_fields = ['technical_score', 'page_speed_score', 'mobile_score',
                       'security_score', 'accessibility_score', 'structured_data_score']
        for field in score_fields:
            if field in validated_data and validated_data[field] is not None:
                validated_data[field] = validator.validate_numeric(
                    validated_data[field], min_val=0, max_val=100, allow_none=True
                )
    
    else:
        raise ValidationError(f"Unknown data type: {data_type}")
    
    return validated_data