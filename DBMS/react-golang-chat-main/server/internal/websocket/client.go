package websocket

import (
	"encoding/json"
	"log"
)

type Connection interface {
	WriteJSON(v interface{}) error
	ReadMessage() (messageType int, p []byte, err error)
	Close() error
}

type Client struct {
	ID   string
	Conn Connection
	Pool *Pool
}

func (c *Client) Read() {
	defer func() {
		c.Pool.Unregister <- c
		err := c.Conn.Close()
		if err != nil {
			log.Println(err)
			return
		}
	}()

	for {
		messageType, p, err := c.Conn.ReadMessage()
		if err != nil {
			log.Println(err)
			return
		}

		// Try to parse as JSON to extract file information
		var parsedMsg Message
		if err := json.Unmarshal(p, &parsedMsg); err == nil && parsedMsg.Type == MessageTypeFile {
			// File message with metadata
			message := Message{
				Type:     parsedMsg.Type,
				Body:     parsedMsg.Body,
				FileName: parsedMsg.FileName,
				FileData: parsedMsg.FileData,
				FileSize: parsedMsg.FileSize,
			}
			c.Pool.Broadcast <- message
			log.Printf("File Message Received: %s (%d bytes)\n", message.FileName, message.FileSize)
		} else {
			// Regular text message
			message := Message{Type: messageType, Body: string(p)}
			c.Pool.Broadcast <- message
			log.Printf("Message Received: %+v\n", message)
		}
	}
}
