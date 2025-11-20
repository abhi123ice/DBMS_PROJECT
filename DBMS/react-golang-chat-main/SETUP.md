# Quick Setup Guide

This guide will help you get the React-Golang chat application running with MySQL and Firebase in under 5 minutes.

## Step 1: Start MySQL

**Using Docker (Recommended):**
```bash
docker run --name chat-mysql \
  -e MYSQL_ROOT_PASSWORD=mypassword \
  -e MYSQL_DATABASE=chatdb \
  -p 3306:3306 \
  -d mysql:8.0
```

**Or use your existing MySQL instance** and create a database:
```sql
CREATE DATABASE chatdb;
```

## Step 2: Configure Server

```bash
cd server

# Copy the example env file
cp .env.example .env

# Edit .env and set your MySQL connection string
# Example: MYSQL_DSN=root:mypassword@tcp(localhost:3306)/chatdb?parseTime=true
```

## Step 3: Start Server

```bash
cd server

# Install Go dependencies
go mod download

# Start the server
go run main.go
```

You should see:
```
Realtime Chat App v0.01
```

The server will automatically create the `messages` table on first run.

## Step 4: Start Client

Open a new terminal:

```bash
cd client

# Install npm dependencies
npm install

# Start the dev server
npm run dev
```

The client will open at `http://localhost:5173`

## Step 5: Test It Out

1. Open `http://localhost:5173` in your browser
2. Enter a username
3. Send a message
4. Open another browser tab (or incognito window) with the same URL
5. Enter a different username
6. Send messages between the two windows - they should sync in real-time!
7. Refresh the page - message history should load from MySQL

## Optional: Add Firebase

If you want real-time sync with Firestore:

1. Create a Firebase project at https://console.firebase.google.com/
2. Enable Firestore Database
3. Download service account credentials (Project Settings → Service Accounts → Generate new private key)
4. Save the JSON file as `server/firebase-credentials.json`
5. Edit `server/.env` and add:
   ```
   FIREBASE_CREDENTIALS=./firebase-credentials.json
   FIREBASE_PROJECT_ID=your-project-id
   ```
6. Restart the server

## Verify Everything Works

### Check MySQL
Connect to MySQL and verify messages are being saved:
```bash
docker exec -it chat-mysql mysql -uroot -pmypassword chatdb
```

```sql
SELECT * FROM messages ORDER BY id DESC LIMIT 10;
```

### Check Firestore (if enabled)
Go to Firebase Console → Firestore Database and check the `messages` collection.

### Check Message History
Open browser dev tools (F12) → Network tab → refresh the page.  
You should see a request to `http://localhost:8080/messages` returning your message history.

## Troubleshooting

**Server won't start:**
- Check that MySQL is running: `docker ps` or `mysql -h localhost -u root -p`
- Verify the MYSQL_DSN in `.env` is correct
- Check for port conflicts on 8080

**Client can't connect:**
- Ensure server is running on port 8080
- Check the console for WebSocket errors
- Verify VITE_WS_API_URL in client (defaults to `ws://localhost:8080/ws`)

**Message history not loading:**
- Check browser Network tab for failed `/messages` request
- Verify MySQL connection is working
- Check server logs for errors

## Next Steps

- Customize the UI in `client/src/components/`
- Add authentication/authorization
- Deploy to production (see main README.md)
- Add more features (typing indicators, read receipts, etc.)
