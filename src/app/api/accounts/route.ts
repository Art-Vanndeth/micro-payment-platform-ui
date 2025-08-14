import { NextResponse } from 'next/server'

export async function GET() {
  const mock = Array.from({ length: 8 }).map((_, i) => ({
    accountId: `A-${i}`,
    accountNumber: `0000${i}12345`,
    status: Math.random() > 0.1 ? 'ACTIVE' : 'FROZEN',
    type: Math.random() > 0.3 ? 'BUSINESS' : 'PERSONAL',
    currency: Math.random() > 0.5 ? 'USD' : 'KHR',
    updatedAt: new Date().toISOString(),
    message: 'Mock account'
  }))
  return NextResponse.json(mock)
}