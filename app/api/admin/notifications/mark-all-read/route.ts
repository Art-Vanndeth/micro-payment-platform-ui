import { NextResponse } from "next/server"

export async function POST() {
  try {
    const response = await fetch(`${process.env.GATEWAY_URL}/notifications/api/notifications/mark-all-read`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      throw new Error("Failed to mark all notifications as read")
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Error marking all notifications as read:", error)
    return NextResponse.json({ error: "Failed to mark all notifications as read" }, { status: 500 })
  }
}
