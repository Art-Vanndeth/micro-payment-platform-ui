"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  CreditCard,
  Search,
  RefreshCw,
  Filter,
  Download,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  XCircle,
  Archive,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useWebSocket } from "@/hooks/use-websocket"

interface Transaction {
  transactionId: string
  paymentId: string
  fromAccountNumber: string
  toAccountNumber: string
  amount: number
  currency: "USD" | "KHR"
  transactionType: "DEBIT" | "CREDIT"
  status: "INITIATED" | "COMPLETED" | "FAILED" | "CANCELLED"
  description: string
  updatedAt: number[]
  createdBy: string
  metadata: Record<string, any>
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [backupTransactions, setBackupTransactions] = useState<Transaction[]>([])
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([])
  const [filteredBackupTransactions, setFilteredBackupTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [backupLoading, setBackupLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("ALL")
  const [currencyFilter, setCurrencyFilter] = useState<string>("ALL")
  const [typeFilter, setTypeFilter] = useState<string>("ALL")
  const [activeTab, setActiveTab] = useState("regular")
  const { toast } = useToast()

  // WebSocket for real-time transaction updates
  const { isConnected } = useWebSocket("http://127.0.0.1:8888/notifications/ws", {
    onMessage: (data) => {
      if (data.type === "NEW_TRANSACTION") {
        // Add new transaction to the list
        const newTransaction = data.transaction
        setTransactions((prev) => [newTransaction, ...prev])
        toast({
          title: "New Transaction",
          description: `${newTransaction.transactionType}: $${newTransaction.amount} ${newTransaction.currency}`,
        })
      } else if (data.type === "TRANSACTION_UPDATE") {
        // Update existing transaction
        const updatedTransaction = data.transaction
        setTransactions((prev) =>
          prev.map((tx) => (tx.transactionId === updatedTransaction.transactionId ? updatedTransaction : tx)),
        )
      }
    },
  })

  useEffect(() => {
    fetchTransactions()
  }, [])

  useEffect(() => {
    filterTransactions()
  }, [transactions, backupTransactions, searchTerm, statusFilter, currencyFilter, typeFilter, activeTab])

  const fetchTransactions = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/admin/transactions")
      if (!response.ok) throw new Error("Failed to fetch transactions")

      const data = await response.json()
      setTransactions(data)
    } catch (error) {
      console.error("Error fetching transactions:", error)
      toast({
        title: "Error",
        description: "Failed to fetch transactions",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchBackupTransactions = async () => {
    try {
      setBackupLoading(true)
      const response = await fetch("/api/admin/transactions/backup")
      if (!response.ok) throw new Error("Failed to fetch backup transactions")

      const data = await response.json()
      setBackupTransactions(data)
    } catch (error) {
      console.error("Error fetching backup transactions:", error)
      toast({
        title: "Error",
        description: "Failed to fetch backup transactions",
        variant: "destructive",
      })
    } finally {
      setBackupLoading(false)
    }
  }

  const filterTransactions = () => {
    const sourceTransactions = activeTab === "regular" ? transactions : backupTransactions
    let filtered = sourceTransactions

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (tx) =>
          tx.transactionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tx.paymentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tx.fromAccountNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tx.toAccountNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tx.description.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Status filter
    if (statusFilter !== "ALL") {
      filtered = filtered.filter((tx) => tx.status === statusFilter)
    }

    // Currency filter
    if (currencyFilter !== "ALL") {
      filtered = filtered.filter((tx) => tx.currency === currencyFilter)
    }

    // Type filter
    if (typeFilter !== "ALL") {
      filtered = filtered.filter((tx) => tx.transactionType === typeFilter)
    }

    if (activeTab === "regular") {
      setFilteredTransactions(filtered)
    } else {
      setFilteredBackupTransactions(filtered)
    }
  }

  const formatDate = (dateArray: number[]) => {
    const date = new Date(dateArray[0], dateArray[1] - 1, dateArray[2], dateArray[3], dateArray[4], dateArray[5])
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString(),
      full: date.toLocaleString(),
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      INITIATED: { color: "bg-yellow-100 text-yellow-700", icon: Clock },
      COMPLETED: { color: "bg-green-100 text-green-700", icon: CheckCircle },
      FAILED: { color: "bg-red-100 text-red-700", icon: XCircle },
      CANCELLED: { color: "bg-gray-100 text-gray-700", icon: XCircle },
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.INITIATED
    const Icon = config.icon

    return (
      <Badge variant="secondary" className={`${config.color} flex items-center space-x-1`}>
        <Icon className="h-3 w-3" />
        <span>{status}</span>
      </Badge>
    )
  }

  const getTypeBadge = (type: string) => {
    return (
      <Badge
        variant="outline"
        className={`flex items-center space-x-1 ${
          type === "DEBIT" ? "border-red-200 text-red-700" : "border-green-200 text-green-700"
        }`}
      >
        {type === "DEBIT" ? <TrendingDown className="h-3 w-3" /> : <TrendingUp className="h-3 w-3" />}
        <span>{type}</span>
      </Badge>
    )
  }

  const exportTransactions = () => {
    const dataToExport = activeTab === "regular" ? filteredTransactions : filteredBackupTransactions
    const csvContent = [
      "Transaction ID,Payment ID,From Account,To Account,Amount,Currency,Type,Status,Description,Updated At",
      ...dataToExport.map((tx) =>
        [
          tx.transactionId,
          tx.paymentId,
          tx.fromAccountNumber,
          tx.toAccountNumber,
          tx.amount,
          tx.currency,
          tx.transactionType,
          tx.status,
          tx.description,
          formatDate(tx.updatedAt).full,
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${activeTab}-transactions-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const currentTransactions = activeTab === "regular" ? filteredTransactions : filteredBackupTransactions
  const currentLoading = activeTab === "regular" ? loading : backupLoading

  const stats = {
    total: currentTransactions.length,
    completed: currentTransactions.filter((tx) => tx.status === "COMPLETED").length,
    pending: currentTransactions.filter((tx) => tx.status === "INITIATED").length,
    failed: currentTransactions.filter((tx) => tx.status === "FAILED").length,
    totalVolume: currentTransactions.reduce((sum, tx) => sum + tx.amount, 0),
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Transaction Management</h1>
          <p className="text-gray-600 mt-1">Monitor and manage all banking transactions</p>
        </div>
        <div className="flex items-center space-x-2">
          {isConnected && (
            <Badge variant="secondary" className="bg-green-100 text-green-700">
              Live Updates
            </Badge>
          )}
          <Button onClick={exportTransactions} variant="outline" className="flex items-center space-x-2 bg-transparent">
            <Download className="h-4 w-4" />
            <span>Export</span>
          </Button>
          <Button
            onClick={activeTab === "regular" ? fetchTransactions : fetchBackupTransactions}
            variant="outline"
            className="flex items-center space-x-2 bg-transparent"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <CreditCard className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Failed</p>
                <p className="text-2xl font-bold text-red-600">{stats.failed}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Volume</p>
                <p className="text-2xl font-bold text-pink-600">${stats.totalVolume.toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-pink-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-pink-600" />
            <span>Filters</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by transaction ID, payment ID, account, or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  <SelectItem value="INITIATED">Initiated</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="FAILED">Failed</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
              <Select value={currencyFilter} onValueChange={setCurrencyFilter}>
                <SelectTrigger className="w-24">
                  <SelectValue placeholder="Currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="KHR">KHR</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-24">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All</SelectItem>
                  <SelectItem value="DEBIT">Debit</SelectItem>
                  <SelectItem value="CREDIT">Credit</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Tabs */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="p-6 pb-0">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="regular" className="flex items-center space-x-2">
                  <CreditCard className="h-4 w-4" />
                  <span>Regular Transactions</span>
                </TabsTrigger>
                <TabsTrigger
                  value="backup"
                  className="flex items-center space-x-2"
                  onClick={() => !backupTransactions.length && fetchBackupTransactions()}
                >
                  <Archive className="h-4 w-4" />
                  <span>Backup Transactions</span>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="regular" className="p-6 pt-4">
              <TransactionTable transactions={filteredTransactions} loading={loading} formatDate={formatDate} />
            </TabsContent>

            <TabsContent value="backup" className="p-6 pt-4">
              <TransactionTable
                transactions={filteredBackupTransactions}
                loading={backupLoading}
                formatDate={formatDate}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

function TransactionTable({
  transactions,
  loading,
  formatDate,
}: {
  transactions: Transaction[]
  loading: boolean
  formatDate: (dateArray: number[]) => { date: string; time: string; full: string }
}) {
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      INITIATED: { color: "bg-yellow-100 text-yellow-700", icon: Clock },
      COMPLETED: { color: "bg-green-100 text-green-700", icon: CheckCircle },
      FAILED: { color: "bg-red-100 text-red-700", icon: XCircle },
      CANCELLED: { color: "bg-gray-100 text-gray-700", icon: XCircle },
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.INITIATED
    const Icon = config.icon

    return (
      <Badge variant="secondary" className={`${config.color} flex items-center space-x-1`}>
        <Icon className="h-3 w-3" />
        <span>{status}</span>
      </Badge>
    )
  }

  const getTypeBadge = (type: string) => {
    return (
      <Badge
        variant="outline"
        className={`flex items-center space-x-1 ${
          type === "DEBIT" ? "border-red-200 text-red-700" : "border-green-200 text-green-700"
        }`}
      >
        {type === "DEBIT" ? <TrendingDown className="h-3 w-3" /> : <TrendingUp className="h-3 w-3" />}
        <span>{type}</span>
      </Badge>
    )
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 bg-gray-200 rounded"></div>
        ))}
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Transaction ID</TableHead>
            <TableHead>Payment ID</TableHead>
            <TableHead>From → To</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Date & Time</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((transaction) => {
            const dateInfo = formatDate(transaction.updatedAt)
            return (
              <TableRow key={transaction.transactionId} className="hover:bg-gray-50">
                <TableCell className="font-mono text-xs">{transaction.transactionId.slice(0, 8)}...</TableCell>
                <TableCell className="font-mono text-xs">{transaction.paymentId.slice(0, 8)}...</TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <div className="text-sm font-medium">{transaction.fromAccountNumber}</div>
                    <div className="text-xs text-gray-500">↓</div>
                    <div className="text-sm font-medium">{transaction.toAccountNumber}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-right">
                    <div className="font-semibold">${transaction.amount.toLocaleString()}</div>
                    <div className="text-xs text-gray-500">{transaction.currency}</div>
                  </div>
                </TableCell>
                <TableCell>{getTypeBadge(transaction.transactionType)}</TableCell>
                <TableCell>{getStatusBadge(transaction.status)}</TableCell>
                <TableCell className="max-w-xs truncate" title={transaction.description}>
                  {transaction.description}
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <div className="text-sm">{dateInfo.date}</div>
                    <div className="text-xs text-gray-500">{dateInfo.time}</div>
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      {transactions.length === 0 && (
        <div className="text-center py-8">
          <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No transactions found matching your criteria</p>
        </div>
      )}
    </div>
  )
}
