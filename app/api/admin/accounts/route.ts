import { NextResponse } from "next/server"

export async function GET() {
  try {
    const response = await fetch(`${process.env.GATEWAY_URL}/api/accounts`, {
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      throw new Error("Failed to fetch accounts")
    }

    const accounts = await response.json()
    return NextResponse.json(accounts)
  } catch (error) {
    console.error("Error fetching accounts:", error)
    return NextResponse.json({ error: "Failed to fetch accounts" }, { status: 500 })
  }
}
