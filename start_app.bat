@echo off
echo ============================================
echo   Starting Crime Prediction System
echo ============================================
echo.

REM Check if virtual environment exists
if not exist "venv" (
    echo Virtual environment not found!
    echo Please run install.bat first.
    pause
    exit /b 1
)

REM Activate virtual environment
call venv\Scripts\activate.bat

if %errorlevel% neq 0 (
    echo ERROR: Failed to activate virtual environment.
    pause
    exit /b 1
)

echo.
echo Starting the application...
echo.
echo Open your web browser and go to:
echo   http://localhost:5000
echo.
echo Prediction Years: 2026-2030
echo.
echo Press Ctrl+C to stop the server
echo ============================================
echo.

REM Run the application
python app.py

pause