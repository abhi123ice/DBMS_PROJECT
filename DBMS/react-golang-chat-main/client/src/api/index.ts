import { getWsApiUrl, getHttpApiUrl } from "./config"

let socket: WebSocket | null = null
let messageCallback: ((msg: string) => void) | null = null

const connect = (cb: (msg: string) => void) => {
  const wsApiUrl = getWsApiUrl()
  
  // If already connected, just update the callback
  if (socket && socket.readyState === WebSocket.OPEN) {
    console.log("Already connected, updating callback")
    messageCallback = cb
    return
  }

  // Store the callback
  messageCallback = cb

  socket = new WebSocket(wsApiUrl)
  
  console.log("Attempting Connection...")

  socket.onopen = () => {
    console.log("Successfully connected")
  }

  socket.onmessage = (msg) => {
    console.log("WebSocket received:", msg.data)
    if (messageCallback) {
      messageCallback(msg.data)
    }
  }

  socket.onclose = (event) => {
    console.log("Socket Closed Connection: ", event)
    socket = null
  }

  socket.onerror = (error) => {
    console.log("Socket Error: ", error)
  }
}

const disconnect = () => {
  if (socket) {
    socket.close()
    socket = null
    messageCallback = null
  }
}

const sendMsg = (msg: string) => {
  if (!socket || socket.readyState !== WebSocket.OPEN) {
    console.error("WebSocket is not connected")
    return
  }
  
  console.log("sendMsg called with message length:", msg.length)
  console.log("First 200 chars:", msg.substring(0, 200))
  
  try {
    socket.send(msg)
    console.log("Message sent successfully via WebSocket")
  } catch (error) {
    console.error("Error sending message:", error)
  }
}

interface Message {
  type: number
  body: string
}

const fetchMessageHistory = async (): Promise<Message[]> => {
  const httpApiUrl = getHttpApiUrl()
  try {
    const response = await fetch(`${httpApiUrl}/messages`)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    return await response.json()
  } catch (error) {
    console.error("Failed to fetch message history:", error)
    return []
  }
}

export { connect, sendMsg, fetchMessageHistory, disconnect }
export type { Message }
