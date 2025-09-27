"""
Database utilities for connection pooling and management.
"""
import sqlite3
import threading
import time
import logging
from contextlib import contextmanager
from typing import Optional, Dict, Any
from queue import Queue, Empty
from dataclasses import dataclass

logger = logging.getLogger(__name__)

@dataclass
class ConnectionConfig:
    """Configuration for database connections"""
    database_path: str
    max_connections: int = 10
    timeout: float = 30.0
    check_same_thread: bool = False
    isolation_level: Optional[str] = None
    
class SQLiteConnectionPool:
    """
    SQLite connection pool for managing database connections efficiently.
    
    This pool manages a set of SQLite connections to avoid the overhead
    of creating and closing connections for each database operation.
    """
    
    def __init__(self, config: ConnectionConfig):
        self.config = config
        self._pool = Queue(maxsize=config.max_connections)
        self._all_connections = set()
        self._lock = threading.Lock()
        self._closed = False
        
        # Pre-populate the pool with connections
        self._initialize_pool()
        
    def _initialize_pool(self):
        """Initialize the connection pool with connections"""
        for _ in range(self.config.max_connections):
            conn = self._create_connection()
            if conn:
                self._pool.put(conn)
                self._all_connections.add(conn)
    
    def _create_connection(self) -> Optional[sqlite3.Connection]:
        """Create a new SQLite connection with optimized settings"""
        try:
            conn = sqlite3.connect(
                self.config.database_path,
                check_same_thread=self.config.check_same_thread,
                isolation_level=self.config.isolation_level,
                timeout=self.config.timeout
            )
            
            # Enable WAL mode for better concurrency
            conn.execute('PRAGMA journal_mode=WAL')
            
            # Optimize SQLite settings for performance
            conn.execute('PRAGMA synchronous=NORMAL')
            conn.execute('PRAGMA cache_size=10000')
            conn.execute('PRAGMA temp_store=MEMORY')
            conn.execute('PRAGMA mmap_size=268435456')  # 256MB
            
            # Enable foreign key constraints
            conn.execute('PRAGMA foreign_keys=ON')
            
            conn.row_factory = sqlite3.Row  # Enable dict-like access to rows
            
            return conn
            
        except sqlite3.Error as e:
            logger.error(f"Failed to create database connection: {e}")
            return None
    
    def get_connection(self) -> Optional[sqlite3.Connection]:
        """
        Get a connection from the pool.
        
        Returns:
            A SQLite connection or None if pool is closed or timeout occurs
        """
        if self._closed:
            raise RuntimeError("Connection pool is closed")
            
        try:
            # Try to get a connection from the pool
            conn = self._pool.get(timeout=self.config.timeout)
            
            # Test if connection is still valid
            if self._is_connection_valid(conn):
                return conn
            else:
                # Connection is invalid, create a new one
                with self._lock:
                    self._all_connections.discard(conn)
                new_conn = self._create_connection()
                if new_conn:
                    with self._lock:
                        self._all_connections.add(new_conn)
                    return new_conn
                else:
                    raise sqlite3.Error("Failed to create replacement connection")
                    
        except Empty:
            logger.warning("Connection pool timeout - no connections available")
            return None
        except Exception as e:
            logger.error(f"Error getting connection from pool: {e}")
            return None
    
    def return_connection(self, conn: sqlite3.Connection):
        """
        Return a connection to the pool.
        
        Args:
            conn: The connection to return
        """
        if self._closed:
            self._close_connection(conn)
            return
            
        if conn and self._is_connection_valid(conn):
            try:
                # Rollback any uncommitted transactions
                conn.rollback()
                self._pool.put_nowait(conn)
            except Exception as e:
                logger.error(f"Error returning connection to pool: {e}")
                self._close_connection(conn)
        else:
            self._close_connection(conn)
    
    def _is_connection_valid(self, conn: sqlite3.Connection) -> bool:
        """Check if a connection is still valid"""
        try:
            conn.execute('SELECT 1')
            return True
        except sqlite3.Error:
            return False
    
    def _close_connection(self, conn: sqlite3.Connection):
        """Close a single connection"""
        try:
            with self._lock:
                self._all_connections.discard(conn)
            conn.close()
        except Exception as e:
            logger.error(f"Error closing connection: {e}")
    
    def close_all(self):
        """Close all connections in the pool"""
        self._closed = True
        
        # Close all connections in the pool
        while not self._pool.empty():
            try:
                conn = self._pool.get_nowait()
                self._close_connection(conn)
            except Empty:
                break
        
        # Close any remaining connections
        with self._lock:
            for conn in list(self._all_connections):
                self._close_connection(conn)
    
    @contextmanager
    def get_connection_context(self):
        """
        Context manager for getting and returning connections.
        
        Usage:
            with pool.get_connection_context() as conn:
                cursor = conn.cursor()
                cursor.execute("SELECT * FROM table")
        """
        conn = self.get_connection()
        if conn is None:
            raise sqlite3.Error("Could not obtain database connection")
        
        try:
            yield conn
        finally:
            self.return_connection(conn)
    
    def get_pool_stats(self) -> Dict[str, Any]:
        """Get statistics about the connection pool"""
        return {
            'pool_size': self._pool.qsize(),
            'max_connections': self.config.max_connections,
            'total_connections': len(self._all_connections),
            'is_closed': self._closed
        }

class DatabaseManager:
    """
    Singleton database manager that provides connection pooling for multiple databases.
    """
    
    _instance = None
    _lock = threading.Lock()
    
    def __new__(cls):
        if cls._instance is None:
            with cls._lock:
                if cls._instance is None:
                    cls._instance = super().__new__(cls)
                    cls._instance._pools = {}
                    cls._instance._initialized = False
        return cls._instance
    
    def __init__(self):
        if not self._initialized:
            self._pools = {}
            self._initialized = True
    
    def get_pool(self, database_path: str, **kwargs) -> SQLiteConnectionPool:
        """
        Get or create a connection pool for a database.
        
        Args:
            database_path: Path to the SQLite database
            **kwargs: Additional configuration options
            
        Returns:
            SQLiteConnectionPool instance
        """
        if database_path not in self._pools:
            config = ConnectionConfig(
                database_path=database_path,
                max_connections=kwargs.get('max_connections', 10),
                timeout=kwargs.get('timeout', 30.0),
                check_same_thread=kwargs.get('check_same_thread', False),
                isolation_level=kwargs.get('isolation_level', None)
            )
            self._pools[database_path] = SQLiteConnectionPool(config)
            logger.info(f"Created connection pool for database: {database_path}")
        
        return self._pools[database_path]
    
    def close_all_pools(self):
        """Close all connection pools"""
        for pool in self._pools.values():
            pool.close_all()
        self._pools.clear()
        logger.info("All connection pools closed")
    
    @contextmanager
    def get_connection(self, database_path: str, **kwargs):
        """
        Context manager for getting a database connection.
        
        Usage:
            with db_manager.get_connection('path/to/db.sqlite') as conn:
                cursor = conn.cursor()
                cursor.execute("SELECT * FROM table")
        """
        pool = self.get_pool(database_path, **kwargs)
        with pool.get_connection_context() as conn:
            yield conn

# Global database manager instance
db_manager = DatabaseManager()

# Convenience function for getting connections
def get_db_connection(database_path: str, **kwargs):
    """
    Convenience function to get a database connection context manager.
    
    Usage:
        with get_db_connection('path/to/db.sqlite') as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM table")
    """
    return db_manager.get_connection(database_path, **kwargs)