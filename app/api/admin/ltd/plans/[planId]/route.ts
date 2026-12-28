import { NextResponse } from "next/server"

import { adminActionResponse, requireAdminApi } from "@/lib/admin"
import { LtdError, deleteLtdPlan, updateLtdPlan } from "@/lib/ltd"

type Props = { params: Promise<{ planId: string }> }

export async function PATCH(request: Request, { params }: Props) {
  const auth = await requireAdminApi()
  if (auth.failure) return auth.failure
  const { planId } = await params
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  try {
    const plan = await updateLtdPlan(auth.user.id, planId, body ?? {})
    return NextResponse.json({ plan })
  } catch (error) {
    if (error instanceof LtdError) return NextResponse.json({ error: error.message }, { status: error.status })
    return adminActionResponse(error)
  }
}

export async function DELETE(_request: Request, { params }: Props) {
  const auth = await requireAdminApi()
  if (auth.failure) return auth.failure
  const { planId } = await params
  try {
    return NextResponse.json(await deleteLtdPlan(auth.user.id, planId))
  } catch (error) {
    if (error instanceof LtdError) return NextResponse.json({ error: error.message }, { status: error.status })
    return adminActionResponse(error)
  }
}
