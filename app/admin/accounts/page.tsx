"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Users, Search, SnowflakeIcon as Freeze, Play, RefreshCw, Filter } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Account {
  accountId: string | null
  accountNumber: string
  status: "ACTIVE" | "FROZEN"
  type: "PERSONAL" | "BUSINESS"
  currency: "USD" | "KHR"
  balance?: number
  updatedAt?: string
  createdAt?: string
  ownerName?: string
  email?: string
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [filteredAccounts, setFilteredAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "FROZEN">("ALL")
  const [typeFilter, setTypeFilter] = useState<"ALL" | "PERSONAL" | "BUSINESS">("ALL")
  const [processingAccount, setProcessingAccount] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    fetchAccounts()
  }, [])

  useEffect(() => {
    filterAccounts()
  }, [accounts, searchTerm, statusFilter, typeFilter])

  const fetchAccounts = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/admin/accounts")
      if (!response.ok) throw new Error("Failed to fetch accounts")

      const data = await response.json()
      setAccounts(data)
    } catch (error) {
      console.error("Error fetching accounts:", error)
      toast({
        title: "Error",
        description: "Failed to fetch accounts",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const filterAccounts = () => {
    let filtered = accounts

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (account) =>
          account.accountNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          account.ownerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          account.email?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Status filter
    if (statusFilter !== "ALL") {
      filtered = filtered.filter((account) => account.status === statusFilter)
    }

    // Type filter
    if (typeFilter !== "ALL") {
      filtered = filtered.filter((account) => account.type === typeFilter)
    }

    setFilteredAccounts(filtered)
  }

  const handleAccountAction = async (accountNumber: string, action: "freeze" | "unfreeze") => {
    try {
      setProcessingAccount(accountNumber)

      const response = await fetch(`/api/admin/accounts/${accountNumber}/${action}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error?.reason || `Failed to ${action} account`)
      }

      // Update the account in the local state
      setAccounts((prev) =>
        prev.map((account) =>
          account.accountNumber === accountNumber
            ? { ...account, status: data.status, updatedAt: data.updatedAt }
            : account,
        ),
      )

      toast({
        title: "Success",
        description: data.message,
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setProcessingAccount(null)
    }
  }

  const getStatusBadge = (status: string) => {
    return (
      <Badge
        variant={status === "ACTIVE" ? "default" : "destructive"}
        className={
          status === "ACTIVE"
            ? "bg-green-100 text-green-700 hover:bg-green-200"
            : "bg-red-100 text-red-700 hover:bg-red-200"
        }
      >
        {status}
      </Badge>
    )
  }

  const getTypeBadge = (type: string) => {
    return (
      <Badge
        variant="secondary"
        className={type === "BUSINESS" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"}
      >
        {type}
      </Badge>
    )
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Account Management</h1>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Account Management</h1>
          <p className="text-gray-600 mt-1">Manage customer accounts and their status</p>
        </div>
        <Button onClick={fetchAccounts} variant="outline" className="flex items-center space-x-2 bg-transparent">
          <RefreshCw className="h-4 w-4" />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Accounts</p>
                <p className="text-2xl font-bold text-gray-900">{accounts.length}</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active</p>
                <p className="text-2xl font-bold text-green-600">
                  {accounts.filter((a) => a.status === "ACTIVE").length}
                </p>
              </div>
              <Play className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Frozen</p>
                <p className="text-2xl font-bold text-red-600">
                  {accounts.filter((a) => a.status === "FROZEN").length}
                </p>
              </div>
              <Freeze className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Business</p>
                <p className="text-2xl font-bold text-blue-600">
                  {accounts.filter((a) => a.type === "BUSINESS").length}
                </p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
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
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by account number, name, or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
              >
                <option value="ALL">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="FROZEN">Frozen</option>
              </select>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as any)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
              >
                <option value="ALL">All Types</option>
                <option value="PERSONAL">Personal</option>
                <option value="BUSINESS">Business</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Accounts Table */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle>Accounts ({filteredAccounts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account Number</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Currency</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAccounts.map((account) => (
                  <TableRow key={account.accountNumber} className="hover:bg-gray-50">
                    <TableCell className="font-mono text-sm">{account.accountNumber}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{account.ownerName || "N/A"}</p>
                        <p className="text-sm text-gray-500">{account.email || "N/A"}</p>
                      </div>
                    </TableCell>
                    <TableCell>{getTypeBadge(account.type)}</TableCell>
                    <TableCell>{getStatusBadge(account.status)}</TableCell>
                    <TableCell>{account.currency}</TableCell>
                    <TableCell>
                      {account.balance !== undefined ? `$${account.balance.toLocaleString()}` : "N/A"}
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {account.updatedAt ? new Date(account.updatedAt).toLocaleDateString() : "N/A"}
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        {account.status === "ACTIVE" ? (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="destructive"
                                size="sm"
                                disabled={processingAccount === account.accountNumber}
                              >
                                <Freeze className="h-4 w-4 mr-1" />
                                Freeze
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Freeze Account</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to freeze account {account.accountNumber}? This will prevent all
                                  transactions on this account.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleAccountAction(account.accountNumber, "freeze")}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Freeze Account
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        ) : (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="default"
                                size="sm"
                                disabled={processingAccount === account.accountNumber}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                <Play className="h-4 w-4 mr-1" />
                                Unfreeze
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Unfreeze Account</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to unfreeze account {account.accountNumber}? This will restore
                                  all account functionality.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleAccountAction(account.accountNumber, "unfreeze")}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  Unfreeze Account
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {filteredAccounts.length === 0 && (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No accounts found matching your criteria</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
