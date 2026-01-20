@echo off
echo ====================================
echo MedTech Future - Stopping Project
echo ====================================
echo.

echo Stopping all services...
docker-compose down

echo.
echo All services stopped.
echo.
pause
