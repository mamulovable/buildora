import { NextResponse } from "next/server"

import { adminActionResponse, requireAdminApi } from "@/lib/admin"
import { LtdError, createLtdCodes, exportLtdCodes, listLtdCodes } from "@/lib/ltd"

export async function GET(request: Request) {
  const auth = await requireAdminApi()
  if (auth.failure) return auth.failure
  const url = new URL(request.url)
  try {
    if (url.searchParams.get("export") === "1") {
      const file = await exportLtdCodes({
        planId: url.searchParams.get("planId"),
        status: url.searchParams.get("status"),
        batchId: url.searchParams.get("batchId"),
      })
      return new NextResponse(file.csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="ltd-codes.csv"`,
          "Cache-Control": "no-store",
        },
      })
    }
    const codes = await listLtdCodes({
      planId: url.searchParams.get("planId"),
      status: url.searchParams.get("status"),
      q: url.searchParams.get("q"),
    })
    return NextResponse.json({ codes })
  } catch (error) {
    return adminActionResponse(error)
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi()
  if (auth.failure) return auth.failure
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  try {
    return NextResponse.json(await createLtdCodes(auth.user.id, body ?? {}))
  } catch (error) {
    if (error instanceof LtdError) return NextResponse.json({ error: error.message }, { status: error.status })
    return adminActionResponse(error)
  }
}
