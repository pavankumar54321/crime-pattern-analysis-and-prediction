@echo off
echo ============================================
echo   Installing Crime Prediction System
echo ============================================
echo.

REM Check if Python is installed
where python >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed or not in PATH.
    echo Please install Python from: https://www.python.org/downloads/
    echo Make sure to check "Add Python to PATH" during installation.
    pause
    exit /b 1
)

REM Check Python version
python --version

echo.
echo Step 1: Creating virtual environment...
python -m venv venv

if %errorlevel% neq 0 (
    echo ERROR: Failed to create virtual environment.
    echo Try: python -m pip install virtualenv
    pause
    exit /b 1
)

echo.
echo Step 2: Activating virtual environment...
call venv\Scripts\activate.bat

if %errorlevel% neq 0 (
    echo ERROR: Failed to activate virtual environment.
    pause
    exit /b 1
)

echo.
echo Step 3: Upgrading pip...
python -m pip install --upgrade pip

echo.
echo Step 4: Installing required packages...
python -m pip install Flask pandas numpy

echo.
echo ============================================
echo   Installation Complete!
echo ============================================
echo.
echo To run the application:
echo 1. Activate virtual environment:
echo    call venv\Scripts\activate.bat
echo 2. Run the app:
echo    python app.py
echo.
echo Or simply double-click on 'start_app.bat'
echo.
pause