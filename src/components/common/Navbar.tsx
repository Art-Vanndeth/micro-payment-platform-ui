"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter();
  return (
    <nav className="w-full border-b border-slate-200 bg-white">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded bg-brand-blue" />
          <Link href="/" className="font-semibold">Bank Portal</Link>
        </div>
        <div className="flex items-center gap-4">
          <button
            aria-label="Notifications"
            className="relative p-2 rounded hover:bg-slate-100"
            onClick={() => router.push('/admin/notifications')}
          >
            <Bell className="h-5 w-5" />
            <span className="absolute -top-0.5 -right-0.5 text-[10px] bg-brand-gold text-black rounded-full px-1">0</span>
          </button>
          <Link href="/admin" className="text-sm text-slate-600 hover:text-slate-900">Admin</Link>
        </div>
      </div>
    </nav>
  );
}