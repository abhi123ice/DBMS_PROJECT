# MySQL and Firebase Integration Summary

## What Was Added

### Server-Side Changes

1. **Storage Layer (`server/internal/storage/storage.go`)**
   - MySQL connection with connection pooling
   - Auto-create `messages` table on startup
   - `SaveMessage()` - Persists messages to MySQL
   - `GetRecentMessages()` - Fetches recent message history
   - `MirrorToFirestore()` - Syncs messages to Firebase Firestore (optional)
   - Environment-driven configuration (MYSQL_DSN, FIREBASE_CREDENTIALS, FIREBASE_PROJECT_ID)

2. **Websocket Integration (`server/internal/websocket/pool.go`)**
   - Messages broadcast to clients are automatically saved to MySQL
   - Messages mirrored to Firestore in background (non-blocking)
   - Errors logged but don't break the websocket flow

3. **REST Endpoint (`server/main.go`)**
   - `GET /messages` - Returns recent messages (up to 50)
   - CORS enabled for cross-origin requests

4. **Dependencies (`server/go.mod`)**
   - `github.com/go-sql-driver/mysql` - MySQL driver
   - `firebase.google.com/go/v4` - Firebase Admin SDK
   - `cloud.google.com/go/firestore` - Firestore client

### Client-Side Changes

1. **API Layer (`client/src/api/index.ts`)**
   - `fetchMessageHistory()` - Fetches message history from server
   - Added `Message` type definition
   - `getHttpApiUrl()` helper to derive HTTP URL from WebSocket URL

2. **App Component (`client/src/App.tsx`)**
   - Loads message history on startup
   - Fixed useEffect dependency to prevent infinite loops
   - History displayed chronologically (oldest to newest)

### Documentation

1. **README.md** - Comprehensive guide with:
   - Updated feature list
   - Prerequisites
   - MySQL and Firebase setup instructions
   - Environment variables documentation
   - API endpoints documentation
   - Database schema
   - Docker support
   - Troubleshooting guide

2. **SETUP.md** - Quick-start guide for getting up and running in 5 minutes

3. **server/.env.example** - Template for environment variables

4. **server/.gitignore** - Prevents committing secrets

## Architecture

```
Client Browser
    │
    ├─── WebSocket (ws://localhost:8080/ws) ──┐
    │                                          │
    └─── REST GET /messages ──────────────────┤
                                                │
                                        Go Server (main.go)
                                                │
                    ┌───────────────────────────┼───────────────────────────┐
                    │                           │                           │
            WebSocket Pool                 Storage Layer              HTTP Handlers
         (pool.go, client.go)              (storage.go)             (/messages endpoint)
                    │                           │                           │
                    │                           │                           │
                    ├──── Broadcast ───────────>│                          │
                    │    (on message)            │                          │
                    │                            ├──── SaveMessage() ──────>│
                    │                            │                          │
                    │                            ├──── MirrorToFirestore()─>│
                    │                            │                          │
                    │<──── GetRecentMessages()───┤<─────────────────────────┘
                    │    (on connection)         │
                    │                            │
                    ▼                            ▼
            WebSocket Clients           MySQL Database
                                                │
                                                └──── Firestore (optional)
```

## Database Schema

### MySQL `messages` table
| Column     | Type      | Attributes                      |
|------------|-----------|---------------------------------|
| id         | BIGINT    | PRIMARY KEY, AUTO_INCREMENT     |
| type       | INT       | NOT NULL                        |
| body       | TEXT      |                                 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP       |

### Firestore Collection: `messages`
```json
{
  "type": 1,
  "body": "{\"message\":\"Hello World\",\"username\":\"Alice\"}",
  "created_at": "2025-10-28T12:34:56.789Z"
}
```

## Environment Variables

### Required
- `MYSQL_DSN` - MySQL connection string (e.g., `root:password@tcp(localhost:3306)/chatdb?parseTime=true`)

### Optional (Firebase)
- `FIREBASE_CREDENTIALS` - Path to Firebase service account JSON file
- `FIREBASE_PROJECT_ID` - Firebase project ID

If Firebase credentials are not provided, the app works fine with MySQL-only persistence.

## Message Flow

1. **User sends message** → WebSocket client sends to server
2. **Server receives** → `client.Read()` in `client.go` puts message on `pool.Broadcast` channel
3. **Pool broadcasts** → `pool.handleBroadcast()`:
   - Adds to in-memory history
   - Sends to all connected clients via WebSocket
   - Spawns goroutine to save to MySQL
   - Spawns goroutine to mirror to Firestore (if configured)
4. **Persistence completes** in background (errors logged, not fatal)

5. **New user connects** → Client loads history via REST:
   - `GET /messages` fetches from MySQL
   - Client displays messages in chronological order
   - WebSocket connection established for real-time updates

## Key Features

✅ **Persistent Storage** - Messages survive server restarts  
✅ **Auto-migration** - Database schema created automatically  
✅ **Non-blocking** - DB operations run in background, don't block WebSocket  
✅ **Graceful Degradation** - Firebase optional, MySQL errors logged but don't crash server  
✅ **Message History** - Clients load recent messages on startup  
✅ **Real-time Sync** - New messages still broadcast instantly via WebSocket  
✅ **CORS Enabled** - Client can fetch history from different origin  

## Testing Checklist

- [x] Go tests pass (`go test ./...`)
- [x] Server builds successfully (`go build`)
- [x] Client builds successfully (`npm run build`)
- [x] No import cycles
- [x] No compilation errors
- [x] CORS headers set for `/messages` endpoint

## Next Steps / Enhancements

Possible improvements:
- Add pagination for message history (currently limited to 50)
- Add filtering by date range or user
- Implement message search
- Add database migrations tool (e.g., golang-migrate)
- Add unit tests for storage layer
- Add integration tests with test database
- Implement message deletion/editing
- Add read receipts stored in DB
- Add user profile storage
- Implement rate limiting on REST endpoints
