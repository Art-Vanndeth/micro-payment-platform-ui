"use client";

import { Bell } from 'lucide-react'

export default function NotificationBell({ count = 0, onClick }: { count?: number; onClick?: () => void }) {
  return (
    <button onClick={onClick} className="relative p-2 rounded hover:bg-slate-100" aria-label="Notifications">
      <Bell className="h-5 w-5" />
      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 text-[10px] bg-brand-gold text-black rounded-full px-1">
          {count}
        </span>
      )}
    </button>
  )
}