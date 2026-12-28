import { NextResponse } from "next/server"

import { adminActionResponse, requireAdminApi } from "@/lib/admin"
import { LtdError, assignLtdPlan, listLtdUsers, revokeLtdUser } from "@/lib/ltd"

export async function GET(request: Request) {
  const auth = await requireAdminApi()
  if (auth.failure) return auth.failure
  const q = new URL(request.url).searchParams.get("q")
  try {
    return NextResponse.json({ users: await listLtdUsers(q) })
  } catch (error) {
    return adminActionResponse(error)
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi()
  if (auth.failure) return auth.failure
  const body = (await request.json().catch(() => null)) as {
    action?: unknown
    userId?: unknown
    planId?: unknown
  } | null
  const userId = Number(body?.userId)
  if (!Number.isInteger(userId)) return NextResponse.json({ error: "Invalid user." }, { status: 400 })
  try {
    if (body?.action === "revoke") return NextResponse.json(await revokeLtdUser(auth.user.id, userId))
    if (body?.action === "assign" && typeof body.planId === "string") {
      return NextResponse.json(await assignLtdPlan(auth.user.id, userId, body.planId))
    }
    return NextResponse.json({ error: "Unknown action." }, { status: 400 })
  } catch (error) {
    if (error instanceof LtdError) return NextResponse.json({ error: error.message }, { status: error.status })
    return adminActionResponse(error)
  }
}
