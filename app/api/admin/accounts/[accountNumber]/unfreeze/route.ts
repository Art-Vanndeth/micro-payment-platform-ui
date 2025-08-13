import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest, { params }: { params: { accountNumber: string } }) {
  try {
    const { accountNumber } = params

    const response = await fetch(`${process.env.GATEWAY_URL}/api/accounts/${accountNumber}/unfreeze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json(
        { error: data.error || { reason: "Failed to unfreeze account" } },
        { status: response.status },
      )
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error unfreezing account:", error)
    return NextResponse.json({ error: { reason: "Internal server error" } }, { status: 500 })
  }
}
