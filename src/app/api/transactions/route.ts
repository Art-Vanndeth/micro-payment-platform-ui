import { NextResponse } from 'next/server'

export async function GET() {
  const mock = Array.from({ length: 15 }).map((_, i) => ({
    transactionId: `T-${1000 + i}`,
    paymentId: `P-${1000 + i}`,
    fromAccountNumber: '1234567890',
    toAccountNumber: '0987654321',
    amount: Math.round(Math.random() * 1000) + 1,
    currency: Math.random() > 0.5 ? 'USD' : 'KHR',
    transactionType: 'TRANSFER',
    status: Math.random() > 0.7 ? 'FAILED' : 'COMPLETED',
    description: 'Mock transaction',
    updatedAt: new Date().toISOString(),
    createdBy: 'system',
    metadata: {}
  }))
  return NextResponse.json(mock)
}