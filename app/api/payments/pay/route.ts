import { type NextRequest, NextResponse } from "next/server"

interface PaymentRequest {
  accountNumber: string
  amount: number
  currency: "USD" | "KHR"
  paymentMethod: string
  recipientAccountNumber: string
  description: string
  reference: string
  cardToken: string
  paymentGateway: string
}

export async function POST(request: NextRequest) {
  try {
    const body: PaymentRequest = await request.json()

    // Validate required fields
    if (!body.accountNumber || !body.recipientAccountNumber || !body.amount) {
      return NextResponse.json(
        {
          responseCode: 1,
          errorCode: "001",
          responseMessage: "Missing required fields",
          data: null,
        },
        { status: 400 },
      )
    }

    // Validate currency
    if (!["USD", "KHR"].includes(body.currency)) {
      return NextResponse.json(
        {
          responseCode: 1,
          errorCode: "002",
          responseMessage: "Invalid currency. Only USD and KHR are supported",
          data: null,
        },
        { status: 400 },
      )
    }

    const gatewayUrl = process.env.PAYMENT_GATEWAY_URL || "http://127.0.0.1:8888"

    try {
      const response = await fetch(`${gatewayUrl}/api/payments/pay`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.PAYMENT_API_KEY && {
            Authorization: `Bearer ${process.env.PAYMENT_API_KEY}`,
          }),
        },
        body: JSON.stringify(body),
      })

      const result = await response.json()

      if (!response.ok) {
        // Handle API error responses
        return NextResponse.json(
          {
            responseCode: result.responseCode || 1,
            errorCode: result.errorCode || "API_ERROR",
            responseMessage: result.responseMessage || result.message || "Payment failed",
            data: null,
          },
          { status: response.status },
        )
      }

      // Return successful payment response
      return NextResponse.json({
        ...result,
        status: result.status || "COMPLETED",
        message: result.message || "Payment processed successfully",
      })
    } catch (fetchError) {
      console.error("Payment gateway connection error:", fetchError)

      // Handle network/connection errors
      return NextResponse.json(
        {
          responseCode: 1,
          errorCode: "GATEWAY_ERROR",
          responseMessage: "Unable to connect to payment gateway. Please try again later.",
          data: null,
        },
        { status: 503 },
      )
    }
  } catch (error) {
    console.error("Payment processing error:", error)
    return NextResponse.json(
      {
        responseCode: 1,
        errorCode: "500",
        responseMessage: "Internal server error",
        data: null,
      },
      { status: 500 },
    )
  }
}
