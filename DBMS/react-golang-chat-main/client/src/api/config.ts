export const getWsApiUrl = () => import.meta.env.VITE_WS_API_URL

export const getHttpApiUrl = () => {
  const wsUrl = import.meta.env.VITE_WS_API_URL || "ws://localhost:8080/ws"
  // Convert ws:// to http:// or wss:// to https://
  return wsUrl.replace(/^ws:/, "http:").replace(/^wss:/, "https:").replace(/\/ws$/, "")
}
