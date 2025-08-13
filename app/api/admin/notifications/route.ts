import { NextResponse } from "next/server"

export async function GET() {
  try {
    const response = await fetch(`${process.env.GATEWAY_URL}/notifications/api/notifications`, {
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      throw new Error("Failed to fetch notifications")
    }

    const notifications = await response.json()
    return NextResponse.json(notifications)
  } catch (error) {
    console.error("Error fetching notifications:", error)
    return NextResponse.json({ error: "Failed to fetch notifications" }, { status: 500 })
  }
}
