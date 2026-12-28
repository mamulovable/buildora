import { NextResponse } from "next/server"

import { adminActionResponse, requireAdminApi } from "@/lib/admin"
import { LtdError, createLtdPlan, listLtdPlans } from "@/lib/ltd"

export async function GET() {
  const auth = await requireAdminApi()
  if (auth.failure) return auth.failure
  try {
    return NextResponse.json({ plans: await listLtdPlans() })
  } catch (error) {
    return adminActionResponse(error)
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi()
  if (auth.failure) return auth.failure
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  try {
    const plan = await createLtdPlan(auth.user.id, body ?? {})
    return NextResponse.json({ plan })
  } catch (error) {
    if (error instanceof LtdError) return NextResponse.json({ error: error.message }, { status: error.status })
    return adminActionResponse(error)
  }
}
