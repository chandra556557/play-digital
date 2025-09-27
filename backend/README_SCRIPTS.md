# Backend Setup Scripts

This directory contains automated scripts to set up and run the backend server.

## Windows Scripts (.bat files)

### setup_backend.bat
Automated setup script for Windows that:
- Checks if Python is installed
- Creates a virtual environment (if it doesn't exist)
- Activates the virtual environment
- Upgrades pip
- Installs all requirements from requirements.txt
- Creates necessary directories (ai_data, ai_models)

**Usage:**
```cmd
setup_backend.bat
```

### start_backend.bat
Quick start script for Windows that:
- Activates the virtual environment
- Starts the Flask backend server

**Usage:**
```cmd
start_backend.bat
```

## Unix/Linux Scripts (.sh files)

### setup_backend.sh
Automated setup script for Unix/Linux/macOS that:
- Checks if Python is installed (python3 or python)
- Creates a virtual environment (if it doesn't exist)
- Activates the virtual environment
- Upgrades pip
- Installs all requirements from requirements.txt
- Creates necessary directories (ai_data, ai_models)

**Usage:**
```bash
chmod +x setup_backend.sh
./setup_backend.sh
```

### start_backend.sh
Quick start script for Unix/Linux/macOS that:
- Activates the virtual environment
- Starts the Flask backend server

**Usage:**
```bash
chmod +x start_backend.sh
./start_backend.sh
```

## Manual Setup (Alternative)

If you prefer to set up manually:

1. Create virtual environment:
   ```bash
   python -m venv venv
   ```

2. Activate virtual environment:
   - Windows: `venv\Scripts\activate.bat`
   - Unix/Linux/macOS: `source venv/bin/activate`

3. Install requirements:
   ```bash
   pip install -r requirements.txt
   ```

4. Start the server:
   ```bash
   python app.py
   ```

## Server Information

Once started, the backend server will be available at:
- http://localhost:5000
- http://127.0.0.1:5000

Press Ctrl+C to stop the server.

## Requirements

- Python 3.8 or higher
- pip (Python package installer)
- All dependencies listed in requirements.txt

## Features

The backend includes:
- Database connection pooling for improved performance
- SEO analysis endpoints
- Competitor analysis
- Site audit functionality
- Social media analytics
- AI-powered content generation