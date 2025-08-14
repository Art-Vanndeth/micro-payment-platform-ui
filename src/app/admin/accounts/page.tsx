"use client";

import { useQuery } from '@tanstack/react-query'
import apiClient from '@/lib/apiClient'
import AccountsTable from '@/components/accounts/AccountsTable'
import { Account } from '@/types/account'

export default function AccountsPage() {
  const { data = [] } = useQuery({
    queryKey: ['accounts'],
    queryFn: async () => {
      const res = await apiClient.get<Account[]>('/api/accounts')
      return res.data
    }
  })

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Accounts</h1>
      <AccountsTable data={data} />
    </div>
  )
}