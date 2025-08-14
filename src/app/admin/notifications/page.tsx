"use client";

import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import apiClient from '@/lib/apiClient'
import { Notification } from '@/types/notification'
import { useNotificationsWS } from '@/hooks/useNotificationsWS'

export default function NotificationsPage() {
  const { data: initial = [] } = useQuery({
    queryKey: ['notifications-list'],
    queryFn: async () => {
      const res = await apiClient.get<Notification[]>('/api/notifications')
      return res.data
    }
  })

  const [items, setItems] = useState<Notification[]>(initial)

  useEffect(() => setItems(initial), [initial])

  useNotificationsWS((n) => setItems((prev) => [n, ...prev]))

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Notifications</h1>
      <div className="rounded-lg border border-slate-200 bg-white divide-y">
        {items.map((n) => (
          <div key={n.id} className="p-3 text-sm flex items-center justify-between">
            <div>
              <div className="font-medium">{n.type}</div>
              <div className="text-slate-600">{n.message}</div>
            </div>
            <div className="text-xs text-slate-500">{new Date(n.timestamp).toLocaleString()}</div>
          </div>
        ))}
        {items.length === 0 && <div className="p-4 text-sm text-slate-500">No notifications</div>}
      </div>
    </div>
  )
}