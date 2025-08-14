import DataTable, { Column } from '@/components/common/DataTable'
import { Account } from '@/types/account'

export default function AccountsTable({ data }: { data: Account[] }) {
  const columns: Column<Account>[] = [
    { key: 'accountNumber', header: 'Account Number' },
    { key: 'status', header: 'Status' },
    { key: 'type', header: 'Type' },
    { key: 'currency', header: 'Currency' },
    { key: 'updatedAt', header: 'Updated' },
  ]

  return <DataTable columns={columns} data={data} rowKey={(r) => r.accountNumber} />
}