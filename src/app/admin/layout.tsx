import Navbar from '@/components/common/Navbar'
import Sidebar from '@/components/common/Sidebar'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-4 md:p-6 bg-slate-50">{children}</main>
      </div>
    </div>
  )
}