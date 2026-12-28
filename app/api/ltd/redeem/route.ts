import { NextResponse } from "next/server"

import { LtdError, redeemLtdCode } from "@/lib/ltd"
import { getCurrentUser } from "@/lib/session"

export async function POST(request: Request) {
  const user = await getCurrentUser().catch(() => null)
  if (!user) return NextResponse.json({ error: "Please sign in to redeem a code." }, { status: 401 })
  const body = (await request.json().catch(() => null)) as { code?: unknown } | null
  if (typeof body?.code !== "string" || !body.code.trim()) {
    return NextResponse.json({ error: "Enter your redemption code." }, { status: 400 })
  }
  try {
    const result = await redeemLtdCode(user.id, body.code)
    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof LtdError) return NextResponse.json({ error: error.message }, { status: error.status })
    console.error("Redeeming an LTD code failed", error)
    return NextResponse.json({ error: "We couldn't redeem that code. Please try again." }, { status: 500 })
  }
}
