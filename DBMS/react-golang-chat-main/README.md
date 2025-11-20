# React Go Chat
Real-time chat application with user authentication. Built using React.js, Go and WebSocket protocol.  
Features persistent message storage with MySQL and real-time sync with Firebase Firestore.

You can check the live version [here](https://chat.martishin.com/)!    

<img src="https://github.com/martishin/react-golang-chat/blob/main/demo.gif" width="700"/>

## Features 
* User registration
* Real-time messaging between users
* Messages include author username
* **Persistent message storage with MySQL**
* **Real-time message sync with Firebase Firestore**
* Message history loaded on client startup

## Technologies Used
* [Go](https://go.dev/)
* [Gorilla web toolkit](https://gorilla.github.io/)
* [MySQL](https://www.mysql.com/) - Message persistence
* [Firebase Firestore](https://firebase.google.com/docs/firestore) - Real-time sync
* [Docker](https://www.docker.com/)
* [Typescript](https://www.typescriptlang.org/)
* [Vite](https://vitejs.dev/)
* [React.js](https://react.dev/)
* [Tailwind CSS](https://tailwindcss.com/)
* [Jest](https://jestjs.io/)
* [WebSocket](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)

## Prerequisites
* Go 1.24 or higher
* Node.js 18+ and npm
* MySQL 8.0+ (or Docker to run MySQL)
* Firebase project with Firestore enabled (optional)

## Environment Setup

### MySQL Setup
You need a running MySQL instance. Options:

**Option 1: Using Docker**
```bash
docker run --name chat-mysql \
  -e MYSQL_ROOT_PASSWORD=yourpassword \
  -e MYSQL_DATABASE=chatdb \
  -p 3306:3306 \
  -d mysql:8.0
```

**Option 2: Local MySQL**
Create a database:
```sql
CREATE DATABASE chatdb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Firebase Setup (Optional)
Firebase is optional. If you skip this, messages will only be stored in MySQL.

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Firestore Database in your project
3. Go to Project Settings → Service Accounts
4. Click "Generate new private key" and save the JSON file
5. Place the JSON file in a secure location (e.g., `server/firebase-credentials.json`)
6. **Important:** Add `firebase-credentials.json` to `.gitignore` to avoid committing secrets

### Server Environment Variables
Create a `.env` file in the `server` directory or set these environment variables:

```bash
# Required
MYSQL_DSN=root:yourpassword@tcp(localhost:3306)/chatdb?parseTime=true

# Optional - only if you want Firebase sync
FIREBASE_CREDENTIALS=/path/to/firebase-credentials.json
FIREBASE_PROJECT_ID=your-project-id
```

**Note:** The server will automatically create the `messages` table on startup if it doesn't exist.

## Running Locally

### Server
```bash
cd server

# Install dependencies
go mod download

# Set environment variables (or use .env file)
export MYSQL_DSN="root:yourpassword@tcp(localhost:3306)/chatdb?parseTime=true"
# Optional: export FIREBASE_CREDENTIALS="/path/to/firebase-credentials.json"
# Optional: export FIREBASE_PROJECT_ID="your-project-id"

# Start the server
go run main.go
```

The server will:
- Start on port 8080
- Connect to MySQL and create the `messages` table
- Connect to Firebase (if credentials provided)
- Expose WebSocket endpoint at `ws://localhost:8080/ws`
- Expose REST endpoint at `http://localhost:8080/messages` for message history

### Client 
```bash
cd client

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The client will start on `http://localhost:5173` (default Vite port).

## API Endpoints

### WebSocket
- `ws://localhost:8080/ws` - WebSocket connection for real-time messaging

### REST
- `GET http://localhost:8080/messages` - Fetch recent messages (up to 50)
  - Returns: `[{"type": 1, "body": "{\"message\":\"Hello\",\"username\":\"User1\"}"}, ...]`

## Database Schema

### MySQL `messages` table
```sql
CREATE TABLE messages (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  type INT NOT NULL,
  body TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
```

### Firestore Collection
- Collection: `messages`
- Document fields:
  - `type` (number)
  - `body` (string)
  - `created_at` (timestamp)

## Building for Production

### Server
```bash
cd server
go build -o chat-server
./chat-server  # Make sure to set environment variables first
```

### Client
```bash
cd client
npm run build
# Output will be in client/dist/
```

## Docker Support
A Dockerfile is provided in the `server` directory. To build and run:

```bash
cd server
docker build -t react-go-chat-server .
docker run -p 8080:8080 \
  -e MYSQL_DSN="root:password@tcp(host.docker.internal:3306)/chatdb?parseTime=true" \
  react-go-chat-server
```

## Testing
```bash
# Server tests
cd server
go test ./...

# Client tests
cd client
npm test
```

## Troubleshooting

### Server won't start
- **Error: "MYSQL_DSN environment variable not set"**
  - Solution: Set the `MYSQL_DSN` environment variable with your MySQL connection string

- **Error: "dial tcp: connect: connection refused"**
  - Solution: Ensure MySQL is running and accessible at the specified host/port

### Client can't load message history
- Check that the server is running on `http://localhost:8080`
- Verify CORS headers are set (already configured in the code)
- Check browser console for network errors

### Firebase not working
- Verify `FIREBASE_CREDENTIALS` points to a valid service account JSON file
- Ensure `FIREBASE_PROJECT_ID` matches your Firebase project
- Check server logs for Firebase-related errors (these are non-fatal and won't crash the server)
