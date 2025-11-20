@echo off
echo Starting React-Go Chat Application...
echo.

REM Start Go Server (reads from server/.env file)
echo [1/2] Starting Go backend server on port 8080...
cd server
start "Go Server" cmd /k "set MYSQL_DSN=root:Jaga123@tcp(localhost:3306)/chatdb?parseTime=true& set FIREBASE_CREDENTIALS=./firebase-credentials.json& set FIREBASE_PROJECT_ID=react-go-chat& go run main.go"
cd ..

timeout /t 3 /nobreak >nul

REM Start React Client
echo [2/2] Starting React client on port 5173...
cd client
start "React Client" cmd /k "npm run dev"
cd ..

echo.
echo ============================================
echo Both servers are starting in separate windows
echo ============================================
echo.
echo Go Server:     http://localhost:8080
echo React Client:  http://localhost:5173
echo.
echo Open http://localhost:5173 in your browser
echo.
pause
