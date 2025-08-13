"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Users,
  CreditCard,
  TrendingUp,
  AlertCircle,
  DollarSign,
  Activity,
  RefreshCw,
  Wifi,
  WifiOff,
} from "lucide-react"
import { useDashboardData } from "@/hooks/use-api"
import { useToast } from "@/hooks/use-toast"

interface Transaction {
  transactionId: string
  paymentId: string
  fromAccountNumber: string
  toAccountNumber: string
  amount: number
  currency: string
  transactionType: string
  status: string
  description: string
  updatedAt: number[]
  createdBy: string
}

export default function AdminDashboard() {
  const { data, isLoading, error, refetch, isRefetching } = useDashboardData()
  const { toast } = useToast()

  const stats = data
    ? {
        totalAccounts: data.accounts.length,
        activeAccounts: data.accounts.filter((acc: any) => acc.status === "ACTIVE").length,
        frozenAccounts: data.accounts.filter((acc: any) => acc.status === "FROZEN").length,
        totalTransactions: data.transactions.length,
        pendingTransactions: data.transactions.filter((tx: any) => tx.status === "INITIATED").length,
        totalVolume: data.transactions.reduce((sum: number, tx: any) => sum + tx.amount, 0),
        unreadNotifications: data.notifications.filter((notif: any) => !notif.isRead).length,
      }
    : {
        totalAccounts: 0,
        activeAccounts: 0,
        frozenAccounts: 0,
        totalTransactions: 0,
        pendingTransactions: 0,
        totalVolume: 0,
        unreadNotifications: 0,
      }

  const recentTransactions = data
    ? data.transactions
        .sort((a: Transaction, b: Transaction) => {
          const dateA = new Date(
            a.updatedAt[0],
            a.updatedAt[1] - 1,
            a.updatedAt[2],
            a.updatedAt[3],
            a.updatedAt[4],
            a.updatedAt[5],
          )
          const dateB = new Date(
            b.updatedAt[0],
            b.updatedAt[1] - 1,
            b.updatedAt[2],
            b.updatedAt[3],
            b.updatedAt[4],
            b.updatedAt[5],
          )
          return dateB.getTime() - dateA.getTime()
        })
        .slice(0, 5)
    : []

  if (error) {
    toast({
      title: "Error",
      description: "Failed to fetch dashboard data",
      variant: "destructive",
    })
  }

  const formatDate = (dateArray: number[]) => {
    const date = new Date(dateArray[0], dateArray[1] - 1, dateArray[2], dateArray[3], dateArray[4], dateArray[5])
    return date.toLocaleString()
  }

  const statCards = [
    {
      title: "Total Accounts",
      value: stats.totalAccounts,
      icon: Users,
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      textColor: "text-blue-700",
    },
    {
      title: "Active Accounts",
      value: stats.activeAccounts,
      icon: Activity,
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50",
      textColor: "text-green-700",
    },
    {
      title: "Total Transactions",
      value: stats.totalTransactions,
      icon: CreditCard,
      color: "from-purple-500 to-purple-600",
      bgColor: "bg-purple-50",
      textColor: "text-purple-700",
    },
    {
      title: "Total Volume",
      value: `$${stats.totalVolume.toLocaleString()}`,
      icon: DollarSign,
      color: "from-pink-500 to-rose-600",
      bgColor: "bg-pink-50",
      textColor: "text-pink-700",
    },
    {
      title: "Pending Transactions",
      value: stats.pendingTransactions,
      icon: TrendingUp,
      color: "from-orange-500 to-orange-600",
      bgColor: "bg-orange-50",
      textColor: "text-orange-700",
    },
    {
      title: "Unread Notifications",
      value: stats.unreadNotifications,
      icon: AlertCircle,
      color: "from-red-500 to-red-600",
      bgColor: "bg-red-50",
      textColor: "text-red-700",
    },
  ]

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/3"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with connection status */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's what's happening with your banking system.</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            {!error ? <Wifi className="h-4 w-4 text-green-600" /> : <WifiOff className="h-4 w-4 text-red-600" />}
            <span className={`text-sm font-medium ${!error ? "text-green-600" : "text-red-600"}`}>
              {!error ? "Connected" : "Connection Error"}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="flex items-center space-x-2 bg-transparent"
          >
            <RefreshCw className={`h-4 w-4 ${isRefetching ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <Card
            key={index}
            className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-5`}></div>
            <CardContent className="p-6 relative">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.textColor}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Transactions */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CreditCard className="h-5 w-5 text-pink-600" />
              <span>Recent Transactions</span>
            </div>
            <Badge variant="secondary" className="bg-green-100 text-green-700">
              Auto-Refresh
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentTransactions.length > 0 ? (
              recentTransactions.map((transaction: Transaction, index: number) => (
                <div
                  key={transaction.transactionId}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-rose-600 rounded-full flex items-center justify-center">
                      <CreditCard className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{transaction.description}</p>
                      <p className="text-sm text-gray-500">
                        {transaction.fromAccountNumber} → {transaction.toAccountNumber}
                      </p>
                      <p className="text-xs text-gray-400">{formatDate(transaction.updatedAt)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      ${transaction.amount} {transaction.currency}
                    </p>
                    <Badge
                      variant={
                        transaction.status === "INITIATED"
                          ? "secondary"
                          : transaction.status === "COMPLETED"
                            ? "default"
                            : "destructive"
                      }
                      className="text-xs"
                    >
                      {transaction.status}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">No recent transactions</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
