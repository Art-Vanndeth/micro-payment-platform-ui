"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Bell, Check, Eye } from "lucide-react"
import { useWebSocketContext } from "@/contexts/websocket-context"
import Link from "next/link"

interface Notification {
  id: string
  transactionId: string
  message: string
  status: string
  isRead: boolean
  timestamp: number
  type: string
  recipient: string
}

export function NotificationDropdown() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const { isConnected, unreadNotificationCount } = useWebSocketContext()

  useEffect(() => {
    fetchRecentNotifications()

    // Listen for WebSocket messages
    const handleWebSocketMessage = (event: CustomEvent) => {
      const data = event.detail
      if (data.type === "NEW_NOTIFICATION") {
        const newNotification = data.notification
        setNotifications((prev) => [newNotification, ...prev.slice(0, 4)]) // Keep only 5 most recent
      } else if (data.type === "NOTIFICATION_READ") {
        const { notificationId } = data
        setNotifications((prev) =>
          prev.map((notif) => (notif.id === notificationId ? { ...notif, isRead: true } : notif)),
        )
      }
    }

    window.addEventListener("websocket-message", handleWebSocketMessage as EventListener)
    return () => {
      window.removeEventListener("websocket-message", handleWebSocketMessage as EventListener)
    }
  }, [])

  const fetchRecentNotifications = async () => {
    try {
      const gatewayUrl = process.env.NEXT_PUBLIC_GATEWAY_URL || "http://127.0.0.1:8888"
      const response = await fetch(`${gatewayUrl}/notifications/api/notifications`)
      if (!response.ok) throw new Error("Failed to fetch notifications")

      const data = await response.json()
      const sortedData = data.sort((a: Notification, b: Notification) => b.timestamp - a.timestamp)
      setNotifications(sortedData.slice(0, 5)) // Show only 5 most recent
    } catch (error) {
      console.error("Error fetching notifications:", error)
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (notificationId: string, event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()

    try {
      const gatewayUrl = process.env.NEXT_PUBLIC_GATEWAY_URL || "http://127.0.0.1:8888"
      const response = await fetch(`${gatewayUrl}/notifications/api/notifications/${notificationId}/status?read=true`, {
        method: "POST",
      })

      if (response.ok) {
        setNotifications((prev) =>
          prev.map((notif) => (notif.id === notificationId ? { ...notif, isRead: true } : notif)),
        )
      }
    } catch (error) {
      console.error("Error marking notification as read:", error)
    }
  }

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))

    if (diffInMinutes < 1) return "Just now"
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`
    return date.toLocaleDateString()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="relative">
          <Bell className="h-5 w-5" />
          {unreadNotificationCount > 0 && (
            <Badge className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full p-0 flex items-center justify-center">
              {unreadNotificationCount > 99 ? "99+" : unreadNotificationCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notifications</span>
          {isConnected && (
            <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">
              Live
            </Badge>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {loading ? (
          <div className="p-4">
            <div className="animate-pulse space-y-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        ) : notifications.length > 0 ? (
          <>
            {notifications.map((notification) => (
              <DropdownMenuItem key={notification.id} className="p-0">
                <div className={`w-full p-3 hover:bg-gray-50 ${!notification.isRead ? "bg-blue-50" : ""}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <p className={`text-sm ${!notification.isRead ? "font-medium" : ""}`}>
                          {notification.message.length > 50
                            ? `${notification.message.slice(0, 50)}...`
                            : notification.message}
                        </p>
                        {!notification.isRead && <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div>}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{formatTimestamp(notification.timestamp)}</p>
                    </div>
                    {!notification.isRead && (
                      <Button
                        onClick={(e) => markAsRead(notification.id, e)}
                        variant="ghost"
                        size="sm"
                        className="ml-2 h-6 w-6 p-0 hover:bg-blue-100"
                      >
                        <Check className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link
                href="/admin/notifications"
                className="w-full text-center text-sm text-blue-600 hover:text-blue-700"
              >
                <Eye className="h-4 w-4 mr-2" />
                View All Notifications
              </Link>
            </DropdownMenuItem>
          </>
        ) : (
          <div className="p-4 text-center text-gray-500 text-sm">No notifications</div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
