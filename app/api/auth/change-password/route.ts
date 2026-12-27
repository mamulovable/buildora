import { NextResponse } from "next/server"

import { changePassword } from "@/lib/cloudhike-auth"
import { authErrorResponse } from "@/lib/auth-route"
import { PASSWORD_MAX, PASSWORD_MIN } from "@/lib/auth-validation"
import { getSessionToken } from "@/lib/session"

export async function POST(request: Request) {
  const token = await getSessionToken()
  if (!token) return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 })

  const body = (await request.json().catch(() => null)) as {
    currentPassword?: unknown
    newPassword?: unknown
  } | null
  const currentPassword = typeof body?.currentPassword === "string" ? body.currentPassword : ""
  const newPassword = typeof body?.newPassword === "string" ? body.newPassword : ""

  if (!currentPassword) {
    return NextResponse.json({ error: "Enter your current password." }, { status: 400 })
  }
  if (newPassword.length < PASSWORD_MIN) {
    return NextResponse.json(
      { error: `Password must be at least ${PASSWORD_MIN} characters.` },
      { status: 400 }
    )
  }
  if (newPassword.length > PASSWORD_MAX) {
    return NextResponse.json({ error: "Password is too long." }, { status: 400 })
  }

  try {
    await changePassword(token, { currentPassword, newPassword })
    return NextResponse.json({ ok: true })
  } catch (error) {
    return authErrorResponse(error)
  }
}
