"use client";

import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import apiClient from '@/lib/apiClient'
import { useNotificationsWS } from '@/hooks/useNotificationsWS'
import toast from 'react-hot-toast'
import StatsCard from '@/components/common/StatsCard'
import TransactionsTable from '@/components/dashboard/TransactionsTable'
import VolumeChart from '@/components/dashboard/VolumeChart'
import StatusPieChart from '@/components/dashboard/StatusPieChart'
import { Transaction } from '@/types/transaction'

export default function AdminDashboardPage() {
  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions'],
    queryFn: async () => {
      const res = await apiClient.get<Transaction[]>('/api/transactions')
      return res.data
    }
  })

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await apiClient.get<any[]>('/api/notifications')
      return res.data
    }
  })

  useNotificationsWS((n) => {
    toast(n.message)
  })

  const [volumeData, setVolumeData] = useState<{ date: string; volume: number }[]>([])
  const [statusData, setStatusData] = useState<{ name: string; value: number }[]>([])

  useEffect(() => {
    // fake aggregations on client for demo
    const byDate: Record<string, number> = {}
    const byStatus: Record<string, number> = {}
    for (const t of transactions) {
      const d = new Date(typeof t.updatedAt === 'string' ? t.updatedAt : Date.now()).toISOString().slice(0, 10)
      byDate[d] = (byDate[d] || 0) + t.amount
      byStatus[t.status] = (byStatus[t.status] || 0) + 1
    }
    setVolumeData(Object.entries(byDate).sort(([a], [b]) => a.localeCompare(b)).map(([date, volume]) => ({ date, volume })))
    setStatusData(Object.entries(byStatus).map(([name, value]) => ({ name, value })))
  }, [transactions])

  const stats = useMemo(() => ({
    accounts: 24,
    transactions: transactions.length,
    volume: transactions.reduce((s, t) => s + t.amount, 0)
  }), [transactions])

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard title="Accounts" value={stats.accounts} />
        <StatsCard title="Transactions" value={stats.transactions} />
        <StatsCard title="Total Volume" value={stats.volume.toFixed(2)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <VolumeChart data={volumeData} />
        </div>
        <div>
          <StatusPieChart data={statusData} />
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-sm text-slate-500">Recent Transactions</div>
        <TransactionsTable initial={transactions.slice(0, 20)} />
      </div>
    </div>
  )
}