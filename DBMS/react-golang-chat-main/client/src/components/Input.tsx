import { ReactNode, useRef } from "react"

interface InputProps {
  message: string
  setMessage: (message: string) => void
  send: () => void
  sendFile: (file: File) => void
}

export default function Input({ message, setMessage, send, sendFile }: InputProps): ReactNode {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      send()
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log("File input changed, event:", event)
    const file = event.target.files?.[0]
    console.log("Selected file:", file)
    
    if (file) {
      console.log(`File details: Name=${file.name}, Size=${file.size}, Type=${file.type}`)
      
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        console.error("File too large:", file.size)
        alert("File size must be less than 5MB")
        return
      }
      
      console.log("Calling sendFile function...")
      sendFile(file)
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    } else {
      console.error("No file selected")
    }
  }

  const handleAttachClick = () => {
    console.log("Attach button clicked, opening file dialog...")
    fileInputRef.current?.click()
  }

  return (
    <div className="flex w-full border-t border-indigo-200 bg-white p-4">
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={handleFileSelect}
        accept="image/*,.pdf,.doc,.docx,.txt,.zip,.rar"
      />
      <button
        className="mr-2 flex items-center justify-center rounded-lg border border-indigo-200 bg-white p-3 text-indigo-600 transition hover:bg-indigo-50"
        onClick={handleAttachClick}
        title="Attach file"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-5 w-5"
        >
          <path d="M21.731 2.269a2.625 2.625 0 00-3.712 0l-1.157 1.157 3.712 3.712 1.157-1.157a2.625 2.625 0 000-3.712zM19.513 8.199l-3.712-3.712-8.4 8.4a5.25 5.25 0 00-1.32 2.214l-.8 2.685a.75.75 0 00.933.933l2.685-.8a5.25 5.25 0 002.214-1.32l8.4-8.4z" />
          <path d="M5.25 5.25a3 3 0 00-3 3v10.5a3 3 0 003 3h10.5a3 3 0 003-3V13.5a.75.75 0 00-1.5 0v5.25a1.5 1.5 0 01-1.5 1.5H5.25a1.5 1.5 0 01-1.5-1.5V8.25a1.5 1.5 0 011.5-1.5h5.25a.75.75 0 000-1.5H5.25z" />
        </svg>
      </button>
      <input
        type="text"
        className="mr-4 flex-grow rounded-lg border border-indigo-200 p-3 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        placeholder="Type a message..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyPress}
      />
      <button
        className="flex items-center justify-center rounded-lg bg-indigo-600 px-8 text-sm font-medium text-white transition hover:bg-indigo-700"
        onClick={send}
      >
        Send
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="ml-2 h-5 w-5 rotate-90 transform"
        >
          <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"></path>
        </svg>
      </button>
    </div>
  )
}
