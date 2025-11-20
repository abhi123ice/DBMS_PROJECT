# Complete Testing Checklist

## ✅ Automated Tests (Already Passed)
- [x] .env file exists and configured
- [x] Server builds successfully
- [x] Go tests pass

## 🧪 Manual Testing Guide

### Step 1: Start MySQL (Choose one option)

**Option A: Using Docker**
```bash
docker run --name chat-mysql \
  -e MYSQL_ROOT_PASSWORD=testpass \
  -e MYSQL_DATABASE=chatdb \
  -p 3306:3306 \
  -d mysql:8.0
```

**Option B: Existing MySQL**
```sql
CREATE DATABASE chatdb;
```
Then update `server/.env` with your credentials.

---

### Step 2: Start the Server

```bash
cd server
go run main.go
```

**✅ Expected Output:**
```
Realtime Chat App v0.01
```

**❌ If you see errors:**
- "MYSQL_DSN environment variable not set" → Edit `server/.env`
- "dial tcp: connect: connection refused" → MySQL isn't running

---

### Step 3: Test REST Endpoint

Open a new terminal and test the `/messages` endpoint:

```bash
curl http://localhost:8080/messages
```

**✅ Expected:** `[]` or `[{"type":...,"body":"..."}]`

---

### Step 4: Start the Client

In a new terminal:
```bash
cd client
npm run dev
```

**✅ Expected:** Client starts at `http://localhost:5173`

---

### Step 5: Test Message Sending

1. **Open browser** → `http://localhost:5173`
2. **Enter username** → e.g., "Alice"
3. **Send a message** → "Hello World"
4. **Check terminal** → Server should log the message

**✅ Expected server logs:**
```
Message Received: {Type:1 Body:{"message":"Hello World","username":"Alice"}}
Sending message to all clients in Pool: ...
```

---

### Step 6: Verify MySQL Persistence

Check that messages were saved to MySQL:

```bash
# If using Docker:
docker exec -it chat-mysql mysql -uroot -ptestpass chatdb -e "SELECT * FROM messages;"

# If using local MySQL:
mysql -u root -p chatdb -e "SELECT * FROM messages;"
```

**✅ Expected:** You should see your messages in the table

---

### Step 7: Test Message History Loading

1. **Send 2-3 messages** in the chat
2. **Refresh the browser** (F5)
3. **Enter username again**

**✅ Expected:** Previous messages should appear (loaded from MySQL)

---

### Step 8: Test Real-time Sync

1. **Open a second browser window** (or incognito) → `http://localhost:5173`
2. **Enter different username** → "Bob"
3. **Send message from Alice's window**

**✅ Expected:** Message appears in Bob's window instantly

---

### Step 9: Test REST Endpoint with Data

After sending messages, test the REST endpoint again:

```bash
curl http://localhost:8080/messages
```

**✅ Expected:** JSON array with your messages
```json
[
  {"type":1,"body":"{\"message\":\"Hello World\",\"username\":\"Alice\"}"},
  {"type":1,"body":"{\"message\":\"Hi Alice!\",\"username\":\"Bob\"}"}
]
```

---

### Step 10: Test Persistence After Restart

1. **Stop the server** (Ctrl+C)
2. **Start it again** → `go run main.go`
3. **Refresh browser**

**✅ Expected:** Messages still load (from MySQL)

---

## 🔥 Optional: Test Firebase

If you want to test Firestore integration:

1. **Get Firebase credentials:**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create project → Enable Firestore
   - Project Settings → Service Accounts → Generate Key
   - Save as `server/firebase-credentials.json`

2. **Update .env:**
   ```bash
   FIREBASE_CREDENTIALS=./firebase-credentials.json
   FIREBASE_PROJECT_ID=your-project-id
   ```

3. **Restart server and send messages**

4. **Check Firebase Console → Firestore → `messages` collection**

**✅ Expected:** Messages appear in Firestore

---

## 🐛 Troubleshooting

### Server won't start
```
Error: MYSQL_DSN environment variable not set
```
**Fix:** Edit `server/.env` and set `MYSQL_DSN`

### Can't connect to MySQL
```
Error: dial tcp [::1]:3306: connect: connection refused
```
**Fix:** Start MySQL or verify connection string in `.env`

### Messages don't persist
**Check:**
1. Server logs for MySQL errors
2. Run: `docker exec -it chat-mysql mysql -uroot -ptestpass chatdb -e "SHOW TABLES;"`
3. Verify `messages` table exists

### Client can't load history
**Check:**
1. Open browser DevTools → Network tab
2. Look for request to `/messages`
3. Check for CORS errors (already fixed in code)
4. Verify server is running on port 8080

---

## ✨ Success Criteria

Your integration is working correctly if:

- ✅ Server starts without errors
- ✅ Messages persist in MySQL
- ✅ Browser loads message history on refresh
- ✅ REST endpoint returns messages
- ✅ Real-time sync works between windows
- ✅ Server logs show "Sending message to all clients"
- ✅ No errors in browser console

---

## 📊 Quick Visual Test

Run this to see everything in action:

1. **Terminal 1:** `cd server && go run main.go`
2. **Terminal 2:** `cd client && npm run dev`
3. **Browser 1:** `http://localhost:5173` → username: Alice
4. **Browser 2:** `http://localhost:5173` → username: Bob
5. **Send messages back and forth**
6. **Terminal 3:** `curl http://localhost:8080/messages | jq`
7. **Refresh both browsers** → history should load

If all steps work, congratulations! 🎉 Your MySQL + Firebase integration is working perfectly.
