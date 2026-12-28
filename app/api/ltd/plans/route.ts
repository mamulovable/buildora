import { NextResponse } from "next/server"

import { listLtdPlans, toSessionLtdPlan } from "@/lib/ltd"

export async function GET() {
  try {
    const plans = (await listLtdPlans()).filter((plan) => plan.active).map(toSessionLtdPlan)
    return NextResponse.json({ plans })
  } catch (error) {
    console.error("Listing LTD plans failed", error)
    return NextResponse.json({ plans: [] })
  }
}
