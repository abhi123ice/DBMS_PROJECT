package main

import (
	"context"
	"encoding/json"
	"log"
	"net/http"
	"os"
	"react-go-chat/internal/storage"
	"react-go-chat/internal/websocket"
	"time"
)

const (
	readHeaderTimeoutSeconds = 3
)

func serveWs(pool *websocket.Pool, w http.ResponseWriter, r *http.Request) {
	log.Println("WebSocket endpoint hit")
	ws, err := websocket.Upgrade(w, r)
	if err != nil {
		log.Printf("WebSocket upgrade error: %+v\n", err)
		http.Error(w, "Could not upgrade to WebSocket", http.StatusInternalServerError)
		return
	}

	client := &websocket.Client{
		Conn: ws,
		Pool: pool,
	}

	pool.Register <- client
	client.Read()
}

func setupRoutes() {
	pool := websocket.NewPool()
	go pool.Start()

	http.HandleFunc("/ws", func(w http.ResponseWriter, r *http.Request) {
		serveWs(pool, w, r)
	})

	// simple REST endpoint to fetch recent messages from storage
	http.HandleFunc("/messages", func(w http.ResponseWriter, r *http.Request) {
		// Check if storage is initialized
		if os.Getenv("MYSQL_DSN") == "" {
			log.Println("MySQL not configured - returning in-memory history")
			w.Header().Set("Content-Type", "application/json")
			w.Header().Set("Access-Control-Allow-Origin", "*")
			// Return pool history instead
			history := make([]storage.Message, len(pool.History))
			for i, msg := range pool.History {
				history[i] = storage.Message{Type: msg.Type, Body: msg.Body}
			}
			_ = json.NewEncoder(w).Encode(history)
			return
		}

		msgs, err := storage.GetRecentMessages(50)
		if err != nil {
			log.Println("error fetching messages:", err)
			http.Error(w, "could not fetch messages", http.StatusInternalServerError)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Access-Control-Allow-Origin", "*")
		_ = json.NewEncoder(w).Encode(msgs)
	})
}

func main() {
	log.Println("Realtime Chat App v0.01")

	// Initialize storage only if MYSQL_DSN is provided
	if os.Getenv("MYSQL_DSN") != "" {
		if err := storage.Init(context.Background()); err != nil {
			log.Printf("Warning: Storage initialization failed: %v", err)
			log.Println("Continuing without persistence (in-memory only)")
		} else {
			log.Println("MySQL storage initialized successfully")
		}
	} else {
		log.Println("MYSQL_DSN not set - running in memory-only mode (no persistence)")
	}

	setupRoutes()

	server := &http.Server{
		Addr:              ":8080",
		ReadHeaderTimeout: readHeaderTimeoutSeconds * time.Second,
	}

	log.Println("Server starting on http://localhost:8080")
	err := server.ListenAndServe()
	if err != nil {
		panic(err)
	}
}
