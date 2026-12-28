import { LtdAdmin } from "@/components/admin/ltd-admin"
import { AdminPageHeader, StatCard, StatGrid } from "@/components/admin/admin-ui"
import { getLtdOverview, listLtdCodes, listLtdPlans, listLtdUsers, toSessionLtdPlan } from "@/lib/ltd"

export default async function AdminLtdPage() {
  const [overview, plans, users, codes] = await Promise.all([
    getLtdOverview(),
    listLtdPlans(),
    listLtdUsers(),
    listLtdCodes({}),
  ])

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Lifetime deals"
        description="See every LTD buyer, manage plans, and generate or export redemption codes."
      />
      <StatGrid>
        <StatCard label="LTD users" value={overview.users} hint="Redeemed a lifetime plan" />
        <StatCard label="Plans" value={overview.plans} hint="Starter, Pro, Agency, and custom" />
        <StatCard label="Unused codes" value={overview.codes.unused} hint={`${overview.codes.total} codes total`} />
        <StatCard label="Redeemed codes" value={overview.codes.redeemed} hint={`${overview.codes.revoked} revoked`} />
      </StatGrid>
      <LtdAdmin
        plans={plans.map((plan) => ({
          ...toSessionLtdPlan(plan),
          description: plan.description,
          active: plan.active,
          sortOrder: plan.sortOrder,
        }))}
        users={users.map((user) => ({
          ...user,
          ltdRedeemedAt: user.ltdRedeemedAt?.toISOString() ?? null,
        }))}
        codes={codes.map((code) => ({
          ...code,
          createdAt: code.createdAt.toISOString(),
          redeemedAt: code.redeemedAt?.toISOString() ?? null,
        }))}
      />
    </div>
  )
}
