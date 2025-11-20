# Testing Guide for MySQL & Firebase Integration

## Prerequisites Check

Before testing, ensure you have:
- [ ] MySQL running (Docker or local)
- [ ] Environment variables set in `server/.env`
- [ ] Go dependencies installed (`go mod download`)
- [ ] Client dependencies installed (`npm install`)

## Test Plan

### Test 1: MySQL Connection & Auto-Migration

**Goal:** Verify server connects to MySQL and creates the `messages` table.

**Steps:**
1. Start MySQL if not running
2. Start the server
3. Check server logs for successful connection
4. Verify table was created in MySQL

**Expected Results:**
- Server starts without errors
- Server logs show "Realtime Chat App v0.01"
- MySQL `messages` table exists

### Test 2: Message Persistence

**Goal:** Verify messages are saved to MySQL.

**Steps:**
1. Start server and client
2. Send a few messages in the chat
3. Query MySQL to verify messages were saved
4. Restart the server
5. Refresh client - verify messages are loaded from DB

**Expected Results:**
- Messages appear in MySQL `messages` table
- After restart, messages persist
- Client loads history on refresh

### Test 3: REST Endpoint

**Goal:** Verify `/messages` endpoint returns history.

**Steps:**
1. Send some messages via the chat
2. Open browser and navigate to `http://localhost:8080/messages`
3. OR use curl/Postman

**Expected Results:**
- JSON array of messages returned
- Messages ordered chronologically (oldest first)

### Test 4: Real-time Broadcasting

**Goal:** Verify WebSocket still works with persistence.

**Steps:**
1. Open chat in two browser windows
2. Send message from window 1
3. Verify message appears in window 2 instantly

**Expected Results:**
- Messages broadcast in real-time
- No noticeable lag
- Both windows show the message

### Test 5: Firebase Integration (Optional)

**Goal:** Verify messages are mirrored to Firestore.

**Steps:**
1. Set Firebase credentials in `.env`
2. Restart server
3. Send messages
4. Check Firebase Console → Firestore → `messages` collection

**Expected Results:**
- Messages appear in Firestore
- No errors in server logs

### Test 6: Error Handling

**Goal:** Verify app handles errors gracefully.

**Steps:**
1. Stop MySQL
2. Try to start server
3. Start MySQL, restart server
4. Send messages with MySQL stopped (if you can start server)

**Expected Results:**
- Server shows clear error if MySQL is down at startup
- If MySQL fails during runtime, errors are logged but server doesn't crash

---

## Quick Test Commands

Below are the exact commands to run for testing.

