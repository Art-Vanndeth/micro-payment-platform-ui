"use client";

import { useEffect, useMemo, useState } from 'react'
import DataTable, { Column } from '@/components/common/DataTable'
import { Transaction } from '@/types/transaction'
import { formatDate } from '@/utils/formatDate'
import { useTransactionsWS } from '@/hooks/useTransactionsWS'

export default function TransactionsTable({ initial }: { initial: Transaction[] }) {
  const [rows, setRows] = useState<Transaction[]>(initial)

  useTransactionsWS((tx) => {
    setRows((prev) => [tx, ...prev].slice(0, 50))
  })

  useEffect(() => {
    setRows(initial)
  }, [initial])

  const columns: Column<Transaction>[] = useMemo(() => [
    { key: 'transactionId', header: 'ID' },
    { key: 'fromAccountNumber', header: 'From' },
    { key: 'toAccountNumber', header: 'To' },
    { key: 'amount', header: 'Amount' },
    { key: 'currency', header: 'Currency' },
    { key: 'status', header: 'Status' },
    { key: 'updatedAt', header: 'Updated At', render: (r) => formatDate(r.updatedAt) },
  ], [])

  return (
    <DataTable columns={columns} data={rows} rowKey={(r) => r.transactionId} />
  )
}