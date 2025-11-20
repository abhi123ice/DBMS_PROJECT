package main

import (
	"context"
	"encoding/json"
	"log"
	"net/http"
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
	// initialize storage (MySQL + optional Firestore)
	if err := storage.Init(context.Background()); err != nil {
		log.Fatalf("failed to initialize storage: %v", err)
	}
	setupRoutes()

	server := &http.Server{
		Addr:              ":8080",
		ReadHeaderTimeout: readHeaderTimeoutSeconds * time.Second,
	}

	err := server.ListenAndServe()
	if err != nil {
		panic(err)
	}
}
