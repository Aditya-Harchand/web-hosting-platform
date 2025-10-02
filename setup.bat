@echo off
echo Installing dependencies...

echo Installing root dependencies...
call npm install

echo Installing backend dependencies...
cd backend
call npm install
cd ..

echo Installing frontend dependencies...
cd frontend
call npm install
cd ..

echo Setup complete!
echo.
echo To start the platform:
echo 1. Run: npm run dev
echo 2. Open http://localhost:3000 in your browser
echo 3. For serving sites, configure Nginx with the provided config
echo.
pause