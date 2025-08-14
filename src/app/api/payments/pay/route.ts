import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const body = await req.json()
  if (!body?.amount || !body?.accountNumber || !body?.recipientAccountNumber) {
    return NextResponse.json({ responseCode: 400, errorCode: 'BAD_REQUEST', responseMessage: 'Missing fields', data: null }, { status: 400 })
  }

  const ok = Math.random() > 0.1
  if (!ok) {
    return NextResponse.json({ responseCode: 500, errorCode: 'PAYMENT_FAILED', responseMessage: 'Payment failed', data: null }, { status: 500 })
  }

  const now = new Date().toISOString()
  return NextResponse.json({
    paymentId: `P-${Math.floor(Math.random()*100000)}`,
    accountNumber: body.accountNumber,
    recipientAccountNumber: body.recipientAccountNumber,
    amount: body.amount,
    currency: body.currency,
    paymentMethod: body.paymentMethod,
    status: 'COMPLETED',
    description: body.description || null,
    reference: body.reference,
    transactionReference: `TX-${Math.floor(Math.random()*100000)}`,
    gatewayResponse: 'OK',
    createdAt: now,
    updatedAt: now,
    message: 'Payment completed successfully'
  })
}