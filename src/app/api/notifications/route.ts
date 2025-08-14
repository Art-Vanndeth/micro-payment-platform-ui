import { NextResponse } from 'next/server'

export async function GET() {
  const now = Date.now()
  const mock = Array.from({ length: 5 }).map((_, i) => ({
    id: `N-${100 + i}`,
    transactionId: `T-${1000 + i}`,
    message: 'Mock notification',
    status: 'INFO',
    isRead: false,
    timestamp: now - i * 60_000,
    type: 'TRANSACTION',
    recipient: 'admin'
  }))
  return NextResponse.json(mock)
}