import Link from 'next/link'
import { LayoutDashboard, Bell, Users, CreditCard, Database } from 'lucide-react'

export default function Sidebar() {
  return (
    <aside className="hidden md:flex md:w-64 flex-col border-r border-slate-200 bg-white">
      <div className="p-4 text-lg font-semibold">Admin</div>
      <nav className="flex-1 p-2 space-y-1">
        <Link href="/admin" className="flex items-center gap-2 px-3 py-2 rounded hover:bg-slate-100">
          <LayoutDashboard className="h-4 w-4" /> Dashboard
        </Link>
        <Link href="/admin/accounts" className="flex items-center gap-2 px-3 py-2 rounded hover:bg-slate-100">
          <Users className="h-4 w-4" /> Accounts
        </Link>
        <Link href="/admin/transactions" className="flex items-center gap-2 px-3 py-2 rounded hover:bg-slate-100">
          <Database className="h-4 w-4" /> Transactions
        </Link>
        <Link href="/admin/notifications" className="flex items-center gap-2 px-3 py-2 rounded hover:bg-slate-100">
          <Bell className="h-4 w-4" /> Notifications
        </Link>
        <Link href="/" className="flex items-center gap-2 px-3 py-2 rounded hover:bg-slate-100">
          <CreditCard className="h-4 w-4" /> Client Payments
        </Link>
      </nav>
    </aside>
  )
}