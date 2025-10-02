@echo off
echo Starting Web Hosting Platform...

echo Checking Docker...
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Docker not found! Please install Docker Desktop first.
    pause
    exit /b 1
)

echo Starting services with Docker Compose...
docker-compose up -d

echo.
echo Platform is starting up...
echo.
echo Services:
echo - Frontend Dashboard: http://localhost:3000
echo - Backend API: http://localhost:5000  
echo - Deployed Sites: http://localhost:3001/{subdomain}
echo - Database: PostgreSQL on port 5432
echo.
echo To stop: docker-compose down
echo.
pause