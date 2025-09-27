@echo off
echo ========================================
echo Starting Backend Server
echo ========================================

REM Check if virtual environment exists
if not exist "venv" (
    echo ERROR: Virtual environment not found
    echo Please run setup_backend.bat first
    pause
    exit /b 1
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat
if %errorlevel% neq 0 (
    echo ERROR: Failed to activate virtual environment
    pause
    exit /b 1
)

REM Check if app.py exists
if not exist "app.py" (
    echo ERROR: app.py not found in current directory
    pause
    exit /b 1
)

echo Starting Flask application...
echo Server will be available at: http://localhost:5000
echo Press Ctrl+C to stop the server
echo ========================================

python app.py