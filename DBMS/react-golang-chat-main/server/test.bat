@echo off
REM Windows Test Script for Chat App

echo ==================================
echo Chat App Integration Test Suite
echo ==================================
echo.

REM Test 1: Check .env file
echo Test 1: Checking environment configuration...
if exist .env (
    echo [OK] .env file exists
    findstr /C:"MYSQL_DSN=" .env >nul
    if %errorlevel% equ 0 (
        echo [OK] MYSQL_DSN is set
    ) else (
        echo [ERROR] MYSQL_DSN not found in .env
    )
) else (
    echo [ERROR] .env file not found
    echo Please run: copy .env.example .env
)
echo.

REM Test 2: Build server
echo Test 2: Building server...
go build -o test-server.exe .
if %errorlevel% equ 0 (
    echo [OK] Server builds successfully
    del test-server.exe
) else (
    echo [ERROR] Server build failed
    exit /b 1
)
echo.

REM Test 3: Run tests
echo Test 3: Running Go tests...
go test ./...
if %errorlevel% equ 0 (
    echo [OK] All tests pass
) else (
    echo [ERROR] Some tests failed
)
echo.

echo ==================================
echo Manual Testing Steps
echo ==================================
echo.
echo 1. Start MySQL:
echo    docker run --name chat-mysql -e MYSQL_ROOT_PASSWORD=testpass -e MYSQL_DATABASE=chatdb -p 3306:3306 -d mysql:8.0
echo.
echo 2. Edit server/.env with MySQL credentials
echo.
echo 3. Start server:
echo    go run main.go
echo.
echo 4. In new terminal, start client:
echo    cd ..\client
echo    npm run dev
echo.
echo 5. Open http://localhost:5173 and test:
echo    - Send messages
echo    - Refresh page (messages should persist)
echo    - Open in 2 windows (messages should sync)
echo.
echo 6. Verify in MySQL:
echo    docker exec -it chat-mysql mysql -uroot -ptestpass chatdb -e "SELECT * FROM messages;"
echo.
echo 7. Test REST endpoint:
echo    Open http://localhost:8080/messages in browser
echo.
