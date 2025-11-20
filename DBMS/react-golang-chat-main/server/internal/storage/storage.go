package storage

import (
	"context"
	"database/sql"
	"errors"
	"os"
	"time"

	_ "github.com/go-sql-driver/mysql"

	"cloud.google.com/go/firestore"
	firebase "firebase.google.com/go/v4"
	"google.golang.org/api/option"
)

var db *sql.DB
var fsClient *firestore.Client

// Message represents a chat message (duplicated to avoid import cycle)
type Message struct {
	Type     int    `json:"type"`
	Body     string `json:"body"`
	FileName string `json:"fileName,omitempty"`
	FileData string `json:"fileData,omitempty"`
	FileSize int64  `json:"fileSize,omitempty"`
}

// Init initializes MySQL and Firestore clients using environment variables.
// Expected env vars:
//
//	MYSQL_DSN - MySQL DSN, e.g. user:pass@tcp(localhost:3306)/dbname
//	FIREBASE_CREDENTIALS - path to service account JSON file (optional)
//	FIREBASE_PROJECT_ID - Firebase project ID (optional, required when FIREBASE_CREDENTIALS provided)
func Init(ctx context.Context) error {
	dsn := os.Getenv("MYSQL_DSN")
	if dsn == "" {
		return errors.New("MYSQL_DSN environment variable not set")
	}

	var err error
	db, err = sql.Open("mysql", dsn)
	if err != nil {
		return err
	}
	db.SetConnMaxLifetime(time.Minute * 3)
	db.SetMaxOpenConns(10)
	db.SetMaxIdleConns(10)

	if err = db.Ping(); err != nil {
		return err
	}

	if err := ensureMessagesTable(); err != nil {
		return err
	}

	// Initialize Firebase/Firestore if credentials provided
	creds := os.Getenv("FIREBASE_CREDENTIALS")
	proj := os.Getenv("FIREBASE_PROJECT_ID")
	if creds != "" && proj != "" {
		opt := option.WithCredentialsFile(creds)
		app, err := firebase.NewApp(ctx, nil, opt)
		if err != nil {
			return err
		}
		fsClient, err = app.Firestore(ctx)
		if err != nil {
			return err
		}
	}

	return nil
}

func ensureMessagesTable() error {
	query := `CREATE TABLE IF NOT EXISTS messages (
		id BIGINT AUTO_INCREMENT PRIMARY KEY,
		type INT NOT NULL,
		body TEXT,
		file_name VARCHAR(255),
		file_data LONGTEXT,
		file_size BIGINT,
		created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
	) ENGINE=InnoDB;`
	_, err := db.Exec(query)
	return err
}

// SaveMessage persists a Message into MySQL.
func SaveMessage(msg Message) error {
	if db == nil {
		return errors.New("database not initialized")
	}
	_, err := db.Exec(
		"INSERT INTO messages (type, body, file_name, file_data, file_size) VALUES (?, ?, ?, ?, ?)",
		msg.Type, msg.Body, msg.FileName, msg.FileData, msg.FileSize,
	)
	return err
}

// GetRecentMessages returns the most recent messages (up to limit) in chronological order.
func GetRecentMessages(limit int) ([]Message, error) {
	if db == nil {
		return nil, errors.New("database not initialized")
	}
	if limit <= 0 {
		limit = 50
	}
	rows, err := db.Query(
		"SELECT type, body, COALESCE(file_name, ''), COALESCE(file_data, ''), COALESCE(file_size, 0) FROM messages ORDER BY id DESC LIMIT ?",
		limit,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	msgs := make([]Message, 0)
	for rows.Next() {
		var m Message
		if err := rows.Scan(&m.Type, &m.Body, &m.FileName, &m.FileData, &m.FileSize); err != nil {
			return nil, err
		}
		msgs = append(msgs, m)
	}
	// currently msgs is newest-first; reverse to chronological
	for i, j := 0, len(msgs)-1; i < j; i, j = i+1, j-1 {
		msgs[i], msgs[j] = msgs[j], msgs[i]
	}
	return msgs, nil
}

// MirrorToFirestore saves the message into Firestore if initialized. Non-fatal: returns nil when Firestore not configured.
func MirrorToFirestore(ctx context.Context, msg Message) error {
	if fsClient == nil {
		return nil
	}
	data := map[string]interface{}{
		"type":       msg.Type,
		"body":       msg.Body,
		"created_at": time.Now(),
	}
	if msg.FileName != "" {
		data["fileName"] = msg.FileName
		data["fileSize"] = msg.FileSize
		// Note: Storing large file data in Firestore is not recommended
		// Consider storing files in Firebase Storage and only storing the URL here
	}
	_, _, err := fsClient.Collection("messages").Add(ctx, data)
	return err
}
