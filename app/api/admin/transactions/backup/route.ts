import { NextResponse } from "next/server"

export async function GET() {
  try {
    const response = await fetch(`${process.env.GATEWAY_URL}/api/transactions/backup`, {
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      throw new Error("Failed to fetch backup transactions")
    }

    const transactions = await response.json()
    return NextResponse.json(transactions)
  } catch (error) {
    console.error("Error fetching backup transactions:", error)
    return NextResponse.json({ error: "Failed to fetch backup transactions" }, { status: 500 })
  }
}
