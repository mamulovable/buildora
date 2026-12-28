import { NextResponse } from "next/server"

import { adminActionResponse, requireAdminApi } from "@/lib/admin"
import { LtdError, deleteLtdCode, revokeLtdCode } from "@/lib/ltd"

type Props = { params: Promise<{ codeId: string }> }

export async function POST(request: Request, { params }: Props) {
  const auth = await requireAdminApi()
  if (auth.failure) return auth.failure
  const { codeId } = await params
  const body = (await request.json().catch(() => null)) as { action?: unknown } | null
  try {
    if (body?.action === "revoke") return NextResponse.json(await revokeLtdCode(auth.user.id, codeId))
    return NextResponse.json({ error: "Unknown action." }, { status: 400 })
  } catch (error) {
    if (error instanceof LtdError) return NextResponse.json({ error: error.message }, { status: error.status })
    return adminActionResponse(error)
  }
}

export async function DELETE(_request: Request, { params }: Props) {
  const auth = await requireAdminApi()
  if (auth.failure) return auth.failure
  const { codeId } = await params
  try {
    return NextResponse.json(await deleteLtdCode(auth.user.id, codeId))
  } catch (error) {
    if (error instanceof LtdError) return NextResponse.json({ error: error.message }, { status: error.status })
    return adminActionResponse(error)
  }
}
