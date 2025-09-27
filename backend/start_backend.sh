#!/bin/bash

echo "========================================"
echo "Starting Backend Server"
echo "========================================"

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "ERROR: Virtual environment not found"
    echo "Please run setup_backend.sh first"
    exit 1
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to activate virtual environment"
    exit 1
fi

# Check if app.py exists
if [ ! -f "app.py" ]; then
    echo "ERROR: app.py not found in current directory"
    exit 1
fi

echo "Starting Flask application..."
echo "Server will be available at: http://localhost:5000"
echo "Press Ctrl+C to stop the server"
echo "========================================"

python app.py