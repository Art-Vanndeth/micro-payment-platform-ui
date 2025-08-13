import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"

const API_BASE_URL = process.env.NEXT_PUBLIC_GATEWAY_URL || "http://127.0.0.1:8888"

// API fetch function with better error handling
async function apiFetch(endpoint: string, options?: RequestInit) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  })

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`)
  }

  return response.json()
}

// Dashboard data hook
export function useDashboardData() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const [accounts, transactions, notifications] = await Promise.all([
        apiFetch("/api/accounts"),
        apiFetch("/api/transactions"),
        apiFetch("/notifications/api/notifications"),
      ])
      return { accounts, transactions, notifications }
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes instead of constantly
  })
}

// Accounts data hook
export function useAccounts() {
  return useQuery({
    queryKey: ["accounts"],
    queryFn: () => apiFetch("/api/accounts"),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Transactions data hook
export function useTransactions() {
  return useQuery({
    queryKey: ["transactions"],
    queryFn: () => apiFetch("/api/transactions"),
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

// Backup transactions data hook
export function useBackupTransactions() {
  return useQuery({
    queryKey: ["transactions", "backup"],
    queryFn: () => apiFetch("/api/transactions/backup"),
    staleTime: 10 * 60 * 1000, // 10 minutes - backup data changes less frequently
  })
}

// Notifications data hook
export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () => apiFetch("/notifications/api/notifications"),
    staleTime: 1 * 60 * 1000, // 1 minute
    refetchInterval: 2 * 60 * 1000, // Refetch every 2 minutes instead of constantly
  })
}

// Account freeze/unfreeze mutations
export function useAccountActions() {
  const queryClient = useQueryClient()

  const freezeAccount = useMutation({
    mutationFn: (accountNumber: string) => apiFetch(`/api/accounts/${accountNumber}/freeze`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard"] })
    },
  })

  const unfreezeAccount = useMutation({
    mutationFn: (accountNumber: string) => apiFetch(`/api/accounts/${accountNumber}/unfreeze`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard"] })
    },
  })

  return { freezeAccount, unfreezeAccount }
}

// Notification actions
export function useNotificationActions() {
  const queryClient = useQueryClient()

  const markAsRead = useMutation({
    mutationFn: (notificationId: string) =>
      apiFetch(`/notifications/api/notifications/${notificationId}/status?read=true`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard"] })
    },
  })

  const markAllAsRead = useMutation({
    mutationFn: () => apiFetch("/notifications/api/notifications/mark-all-read", { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard"] })
    },
  })

  return { markAsRead, markAllAsRead }
}
