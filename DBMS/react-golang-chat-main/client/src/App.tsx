import { ReactNode, useEffect, useState } from "react"

import { connect, sendMsg, fetchMessageHistory, disconnect, Message } from "./api"
import ChatHistory from "./components/ChatHistory"
import Input from "./components/Input"
import Login from "./components/Login"
import { useAuth } from "./firebase/AuthContext"

function App(): ReactNode {
  const [chatHistory, setChatHistory] = useState<string[]>([])
  const [message, setMessage] = useState<string>("")
  const [username, setUsername] = useState<string>("")
  const { currentUser, logout } = useAuth()

  useEffect(() => {
    if (!currentUser) return

    // Set username from Firebase user
    const displayName = currentUser.displayName || currentUser.email?.split("@")[0] || "User"
    setUsername(displayName)
    console.log("User logged in:", displayName)

    // Load message history from server
    const loadHistory = async () => {
      console.log("Fetching message history...")
      const history = await fetchMessageHistory()
      console.log("Received history:", history)
      const formattedHistory = history.map((msg: Message) => JSON.stringify(msg))
      console.log("Formatted history:", formattedHistory)
      setChatHistory(formattedHistory)
    }
    loadHistory()

    // Connect to WebSocket only once
    connect((msg: string) => {
      console.log("Got message from WebSocket:", msg)
      setChatHistory((prevState) => {
        // Check if message already exists to prevent duplicates
        if (prevState.includes(msg)) {
          console.log("Duplicate message detected, skipping:", msg)
          return prevState
        }
        return [...prevState, msg]
      })
    })

    // Cleanup function
    return () => {
      console.log("Cleaning up - disconnecting WebSocket")
      disconnect()
    }
  }, [currentUser])

  const send = async () => {
    if (message.trim() === "" || !currentUser) {
      return
    }

    const requestBody = JSON.stringify({
      message: message,
      username: username,
    })

    console.log("Sending msg: ", requestBody)
    sendMsg(requestBody)
    setMessage("")
  }

  const sendFile = async (file: File) => {
    if (!currentUser) {
      return
    }

    console.log("Starting file upload:", file.name, "Size:", file.size, "Type:", file.type)

    // Convert file to base64
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const base64Data = e.target?.result as string
        // Remove the data URL prefix (e.g., "data:image/png;base64,")
        const base64String = base64Data.split(",")[1]

        // Create the file message object
        const fileMessageObj = {
          type: 3, // File type
          body: `${username} sent a file: ${file.name}`,
          username: username,
          fileName: file.name,
          fileData: base64String,
          fileSize: file.size,
        }

        // Send as JSON string
        const fileMessage = JSON.stringify(fileMessageObj)
        
        console.log("Sending file message:", {
          type: 3,
          fileName: file.name,
          fileSize: file.size,
          dataLength: base64String.length
        })
        
        sendMsg(fileMessage)
        console.log("File message sent successfully")
      } catch (error) {
        console.error("Error processing file:", error)
        alert("Failed to process file")
      }
    }

    reader.onerror = (error) => {
      console.error("Error reading file:", error)
      alert("Failed to read file")
    }

    reader.readAsDataURL(file)
  }

  const handleLogout = async () => {
    try {
      await logout()
      setChatHistory([])
      setMessage("")
      setUsername("")
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  if (!currentUser) {
    return <Login />
  }

  return (
    <div className="relative mx-auto mt-8 flex h-[80vh] max-w-2xl flex-col rounded-lg border border-indigo-200 bg-white shadow-xl">
      <div className="flex items-center justify-between border-b border-indigo-200 bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-4">
        <div>
          <h1 className="text-xl font-bold text-white">React Go Chat</h1>
          <p className="text-sm text-indigo-100">Logged in as {username}</p>
        </div>
        <button
          onClick={handleLogout}
          className="rounded-lg bg-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/30"
        >
          Logout
        </button>
      </div>
      <ChatHistory username={username} messages={chatHistory} />
      <Input message={message} setMessage={setMessage} send={send} sendFile={sendFile} />
    </div>
  )
}

export default App
