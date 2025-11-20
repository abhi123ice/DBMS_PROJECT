package websocket

const (
	MessageTypeText = 1
	MessageTypeFile = 3
)

type Message struct {
	Type     int    `json:"type"`
	Body     string `json:"body"`
	FileName string `json:"fileName,omitempty"`
	FileData string `json:"fileData,omitempty"`
	FileSize int64  `json:"fileSize,omitempty"`
}
