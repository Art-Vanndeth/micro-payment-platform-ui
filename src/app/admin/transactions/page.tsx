"use client";

import { useQuery } from '@tanstack/react-query'
import apiClient from '@/lib/apiClient'
import { Transaction } from '@/types/transaction'
import TransactionsTable from '@/components/dashboard/TransactionsTable'

export default function TransactionsPage() {
  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions-all'],
    queryFn: async () => {
      const res = await apiClient.get<Transaction[]>('/api/transactions')
      return res.data
    }
  })
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Transactions</h1>
      <TransactionsTable initial={transactions} />
    </div>
  )
}