#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "=================================="
echo "Chat App Integration Test Suite"
echo "=================================="
echo ""

# Test 1: Check if MySQL is accessible
echo "Test 1: Checking MySQL connection..."
if command -v mysql &> /dev/null; then
    mysql -h localhost -P 3306 -u root -p -e "SHOW DATABASES;" 2>&1 | grep chatdb
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ MySQL is accessible and chatdb exists${NC}"
    else
        echo -e "${YELLOW}! chatdb database not found - it will be created${NC}"
    fi
else
    echo -e "${YELLOW}! mysql client not installed - skipping direct MySQL test${NC}"
fi
echo ""

# Test 2: Check environment variables
echo "Test 2: Checking environment variables..."
if [ -f .env ]; then
    echo -e "${GREEN}✓ .env file exists${NC}"
    if grep -q "MYSQL_DSN=" .env && ! grep -q "yourpassword" .env; then
        echo -e "${GREEN}✓ MYSQL_DSN is configured${NC}"
    else
        echo -e "${RED}✗ MYSQL_DSN needs to be configured in .env${NC}"
        echo "  Edit server/.env and set your MySQL password"
    fi
else
    echo -e "${RED}✗ .env file not found${NC}"
    echo "  Run: cp .env.example .env"
fi
echo ""

# Test 3: Check Go dependencies
echo "Test 3: Checking Go dependencies..."
if go list -m all | grep -q "github.com/go-sql-driver/mysql"; then
    echo -e "${GREEN}✓ MySQL driver installed${NC}"
else
    echo -e "${RED}✗ MySQL driver not found${NC}"
    echo "  Run: go mod download"
fi

if go list -m all | grep -q "firebase.google.com/go"; then
    echo -e "${GREEN}✓ Firebase SDK installed${NC}"
else
    echo -e "${RED}✗ Firebase SDK not found${NC}"
    echo "  Run: go mod download"
fi
echo ""

# Test 4: Try to build
echo "Test 4: Building server..."
go build -o test-server.exe . 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Server builds successfully${NC}"
    rm -f test-server.exe
else
    echo -e "${RED}✗ Server build failed${NC}"
    exit 1
fi
echo ""

# Test 5: Run tests
echo "Test 5: Running Go tests..."
go test ./... 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ All tests pass${NC}"
else
    echo -e "${RED}✗ Some tests failed${NC}"
fi
echo ""

echo "=================================="
echo "Summary"
echo "=================================="
echo "To run the server:"
echo "  1. Make sure MySQL is running"
echo "  2. Edit server/.env with your MySQL credentials"
echo "  3. Run: go run main.go"
echo ""
echo "To test manually:"
echo "  1. Start server: go run main.go"
echo "  2. Start client: cd ../client && npm run dev"
echo "  3. Open browser to http://localhost:5173"
echo "  4. Send messages and verify they persist"
echo ""
