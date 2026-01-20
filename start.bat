@echo off
echo ====================================
echo MedTech Future - Starting Project
echo ====================================
echo.

REM Check if .env exists
if not exist .env (
    echo ERROR: .env file not found!
    echo.
    echo Please create .env file first:
    echo   1. Copy .env.example to .env
    echo   2. Edit .env with your configuration
    echo   3. Run this script again
    echo.
    pause
    exit /b 1
)

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Docker is not running!
    echo Please start Docker Desktop and try again.
    echo.
    pause
    exit /b 1
)

echo Starting all services...
echo.
echo Services will be available at:
echo   - Frontend: http://localhost:3000
echo   - Backend API: http://localhost:8000
echo   - API Docs: http://localhost:8000/docs
echo   - MongoDB: localhost:27017
echo.
echo Press Ctrl+C to stop all services
echo.

docker-compose up
