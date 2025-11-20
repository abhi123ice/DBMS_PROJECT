import { ReactNode } from "react"

import Message from "../models/Message"

interface MessageProps {
  username: string
  message: Message
  isLastMessage: boolean
}

export default function MessageComponent({
  username,
  message,
  isLastMessage,
}: MessageProps): ReactNode {
  console.log(username, message)
  const isCurrentUser = message.username === username

  const handleFileDownload = (fileName: string, fileData: string) => {
    try {
      // Convert base64 to blob
      const byteCharacters = atob(fileData)
      const byteNumbers = new Array(byteCharacters.length)
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i)
      }
      const byteArray = new Uint8Array(byteNumbers)
      const blob = new Blob([byteArray])

      // Create download link
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = fileName
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error("Error downloading file:", error)
      alert("Failed to download file")
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB"
    return (bytes / (1024 * 1024)).toFixed(2) + " MB"
  }

  const getFileIcon = (fileName: string): string => {
    const ext = fileName.split(".").pop()?.toLowerCase()
    if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext || "")) return "🖼️"
    if (["pdf"].includes(ext || "")) return "📄"
    if (["doc", "docx"].includes(ext || "")) return "📝"
    if (["zip", "rar", "7z"].includes(ext || "")) return "🗜️"
    if (["txt"].includes(ext || "")) return "📃"
    return "📎"
  }

  return (
    <div className="">
      <div className="px-4 pt-2">
        {message.type == 2 ? (
          <p className="text-lg text-gray-400">{message.message}</p>
        ) : message.type == 3 ? (
          // File message
          <div className={`${isCurrentUser ? "text-right" : ""} text-lg`}>
            <div className="text-lg text-indigo-500">{message.username}</div>
            <div
              className={`mt-2 inline-flex cursor-pointer items-center gap-3 rounded-lg border-2 border-indigo-200 bg-indigo-50 p-3 transition hover:bg-indigo-100 ${isCurrentUser ? "float-right" : ""}`}
              onClick={() =>
                message.fileData && message.fileName
                  ? handleFileDownload(message.fileName, message.fileData)
                  : null
              }
            >
              <span className="text-3xl">{getFileIcon(message.fileName || "")}</span>
              <div className="text-left">
                <div className="font-semibold text-indigo-700">{message.fileName}</div>
                <div className="text-sm text-indigo-500">
                  {message.fileSize ? formatFileSize(message.fileSize) : "Unknown size"} • Click
                  to download
                </div>
              </div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-6 w-6 text-indigo-600"
              >
                <path
                  fillRule="evenodd"
                  d="M12 2.25a.75.75 0 01.75.75v11.69l3.22-3.22a.75.75 0 111.06 1.06l-4.5 4.5a.75.75 0 01-1.06 0l-4.5-4.5a.75.75 0 111.06-1.06l3.22 3.22V3a.75.75 0 01.75-.75zm-9 13.5a.75.75 0 01.75.75v2.25a1.5 1.5 0 001.5 1.5h13.5a1.5 1.5 0 001.5-1.5V16.5a.75.75 0 011.5 0v2.25a3 3 0 01-3 3H5.25a3 3 0 01-3-3V16.5a.75.75 0 01.75-.75z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="clear-both"></div>
          </div>
        ) : (
          // Text message
          <div className={`${isCurrentUser ? "text-right" : ""} text-lg`}>
            <div className="text-lg text-indigo-500">{message.username}</div>
            <p className="mt-1 text-lg text-gray-600">{message.message}</p>
          </div>
        )}
        {!isLastMessage && <hr className="mt-1 border-indigo-200" />}
      </div>
    </div>
  )
}
