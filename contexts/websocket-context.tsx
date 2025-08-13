"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { useToast } from "@/hooks/use-toast"

interface WebSocketContextType {
  isConnected: boolean
  connectionStatus: "connecting" | "connected" | "disconnected" | "error"
  unreadNotificationCount: number
  lastTransaction: any | null
  sendMessage: (message: any) => void
  reconnect: () => void
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined)

export function WebSocketProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setIsConnected] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState<"connecting" | "connected" | "disconnected" | "error">(
    "disconnected",
  )
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0)
  const [lastTransaction, setLastTransaction] = useState<any | null>(null)
  const [ws, setWs] = useState<WebSocket | null>(null)
  const [reconnectAttempts, setReconnectAttempts] = useState(0)
  const [reconnectTimeout, setReconnectTimeout] = useState<NodeJS.Timeout | null>(null)
  const { toast } = useToast()

  const maxReconnectAttempts = 5
  const reconnectInterval = 3000

  const connect = () => {
    if (ws?.readyState === WebSocket.OPEN) {
      return
    }

    setConnectionStatus("connecting")

    try {
      const gatewayUrl = process.env.NEXT_PUBLIC_GATEWAY_URL || "http://127.0.0.1:8888"
      const wsUrl = gatewayUrl.replace("http", "http") + "/notifications/ws"
      const websocket = new WebSocket(wsUrl)

      websocket.onopen = () => {
        setIsConnected(true)
        setConnectionStatus("connected")
        setReconnectAttempts(0)
        setWs(websocket)

        // Show connection success toast only after first connection or reconnection
        if (reconnectAttempts > 0) {
          toast({
            title: "Reconnected",
            description: "Real-time updates are back online",
          })
        }
      }

      websocket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          handleWebSocketMessage(data)
        } catch (error) {
          console.error("Failed to parse WebSocket message:", error)
        }
      }

      websocket.onclose = () => {
        setIsConnected(false)
        setConnectionStatus("disconnected")
        setWs(null)

        // Attempt to reconnect
        if (reconnectAttempts < maxReconnectAttempts) {
          setReconnectAttempts((prev) => prev + 1)
          const timeout = setTimeout(() => {
            connect()
          }, reconnectInterval)
          setReconnectTimeout(timeout)
        } else {
          toast({
            title: "Connection Lost",
            description: "Unable to reconnect to real-time updates",
            variant: "destructive",
          })
        }
      }

      websocket.onerror = () => {
        setConnectionStatus("error")
        console.error("WebSocket connection error")
      }
    } catch (error) {
      setConnectionStatus("error")
      console.error("WebSocket connection error:", error)
    }
  }

  const handleWebSocketMessage = (data: any) => {
    switch (data.type) {
      case "NOTIFICATION_COUNT":
        setUnreadNotificationCount(data.count)
        break

      case "NEW_NOTIFICATION":
        setUnreadNotificationCount((prev) => prev + 1)
        toast({
          title: "New Notification",
          description: data.notification?.message || "You have a new notification",
        })
        break

      case "NOTIFICATION_READ":
        setUnreadNotificationCount((prev) => Math.max(0, prev - 1))
        break

      case "ALL_NOTIFICATIONS_READ":
        setUnreadNotificationCount(0)
        break

      case "NEW_TRANSACTION":
        setLastTransaction(data.transaction)
        toast({
          title: "New Transaction",
          description: `${data.transaction?.transactionType}: $${data.transaction?.amount} ${data.transaction?.currency}`,
        })
        break

      case "TRANSACTION_UPDATE":
        setLastTransaction(data.transaction)
        break

      default:
        // Forward other message types to individual components
        window.dispatchEvent(
          new CustomEvent("websocket-message", {
            detail: data,
          }),
        )
        break
    }
  }

  const sendMessage = (message: any) => {
    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message))
    }
  }

  const reconnect = () => {
    if (reconnectTimeout) {
      clearTimeout(reconnectTimeout)
    }
    setReconnectAttempts(0)
    connect()
  }

  const disconnect = () => {
    if (reconnectTimeout) {
      clearTimeout(reconnectTimeout)
    }
    if (ws) {
      ws.close()
      setWs(null)
    }
    setIsConnected(false)
    setConnectionStatus("disconnected")
  }

  useEffect(() => {
    connect()

    return () => {
      disconnect()
    }
  }, [])

  useEffect(() => {
    const fetchNotificationCount = async () => {
      try {
        const gatewayUrl = process.env.NEXT_PUBLIC_GATEWAY_URL || "http://127.0.0.1:8888"
        const response = await fetch(`${gatewayUrl}/notifications/api/notifications`)
        if (response.ok) {
          const notifications = await response.json()
          const unreadCount = notifications.filter((n: any) => !n.isRead).length
          setUnreadNotificationCount(unreadCount)
        }
      } catch (error) {
        console.error("Failed to fetch initial notification count:", error)
      }
    }

    fetchNotificationCount()
  }, [])

  return (
    <WebSocketContext.Provider
      value={{
        isConnected,
        connectionStatus,
        unreadNotificationCount,
        lastTransaction,
        sendMessage,
        reconnect,
      }}
    >
      {children}
    </WebSocketContext.Provider>
  )
}

export function useWebSocketContext() {
  const context = useContext(WebSocketContext)
  if (context === undefined) {
    throw new Error("useWebSocketContext must be used within a WebSocketProvider")
  }
  return context
}
