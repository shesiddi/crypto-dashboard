import { useEffect, useRef, useState } from "react";
import type { WSMessage } from "../types/crypto";

// WebSocket server URL
const WS_URL = "ws://localhost:3001";

/*Custom WebSocket hook Handles:
  1. WebSocket connection
  2. Subscription to pair + stream
  3. Message handling
  4. Auto-reconnect if connection drops
  5. Expose connection status for UI feedback
 */
export function useWebSocket(
  pair: string,
  stream: string,
  onMessage: (message: WSMessage) => void,
) {
  // Store WebSocket instance using useRef so it persists across renders without triggering component re-renders.
  const socketRef = useRef<WebSocket | null>(null);

  // Store reconnect timer so we can clear it if component unmounts before reconnecting.
  const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ref for the timer that shows the reconnecting indicator for a brief period after disconnection. This can be used to trigger UI changes such as showing a "Reconnecting..." message.
  const reconnectIndicatorTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Track connection status.This can be used by the UI to display connection warnings.
  const [status, setStatus] = useState<"connecting" | "connected" | "reconnecting">("connecting")   
  useEffect(() => {

    /*Function responsible for establishing WebSocket connection.
     It is separated so it can be reused during reconnection attempts.
     */
    function connect() {
      const ws = new WebSocket(WS_URL)
      socketRef.current = ws

      //Triggered when connection successfully opens.
      ws.onopen = () => {
        console.log("WebSocket connected")
        /**
         * Clear reconnect indicator timer
         * Prevents flicker
         */
        if (reconnectIndicatorTimer.current) {
          clearTimeout(reconnectIndicatorTimer.current)
        }
        setStatus("connected")

        //Subscribe to selected crypto pair and stream.
        ws.send(
          JSON.stringify({
            type: "subscribe",
            pair,
            stream
          })
        )
      }

      // Triggered when a new message arrives from the server.
      ws.onmessage = (event) => {
        const message = JSON.parse(event.data)
        onMessage(message)
      }
      // Handle WebSocket errors.
      ws.onerror = (error) => {
        console.error("WebSocket error:", error)
      }
      // Triggered when the connection closes. We attempt automatic reconnection after 3 seconds.
      ws.onclose = () => {
        console.warn("WebSocket disconnected")

      // Delay showing reconnect warning to avoid flicker
      reconnectIndicatorTimer.current = setTimeout(() => {
        setStatus("reconnecting")
      }, 900) 
         reconnectRef.current = setTimeout(() => {
          connect()
        }, 3000)
      }
    }
    //Establish the initial WebSocket connection.
    connect()

    //Cleanup function when component unmounts.Ensures we properly close the WebSocket and clear timers.
    
    return () => {
      socketRef.current?.close()
      if (reconnectRef.current) {
        clearTimeout(reconnectRef.current)
      }
    }

  }, [pair, stream, onMessage])

  // Return connection status so the UI can display indicators such as "Reconnecting..."
  return { status }

}
