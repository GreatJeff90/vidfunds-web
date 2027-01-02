import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  canAccessSectionWithCustomRole,
  formatRoleLabel,
  isAnyStaff,
  loadUserCustomRole,
  normalizeRole,
  normalizeRoles,
} from "@/lib/auth/roles";
import { AdminMobileNav, AdminSidebar, type AdminNavItem } from "./AdminNavClient";

export const instant = false;

const NAV_ITEMS: AdminNavItem[] = [
  { key: "overview", label: "Overview", shortLabel: "Home", href: "/admin", group: "Operations" },
  { key: "verifications", label: "Verifications", shortLabel: "Verify", href: "/admin/verifications", group: "Operations" },
  { key: "campaigns", label: "Campaigns", shortLabel: "Campaigns", href: "/admin/campaigns", group: "Operations" },
  { key: "campaigns", label: "Active Campaigns", shortLabel: "Active", href: "/admin/active-campaigns", group: "Operations" },
  { key: "reviews", label: "Video Reviews", shortLabel: "Reviews", href: "/admin/reviews", group: "Operations" },
  { key: "payouts", label: "Payouts", shortLabel: "Payouts", href: "/admin/payouts", group: "Operations" },
  { key: "support", label: "Support Desk", shortLabel: "Support", href: "/admin/support", group: "Operations" },
  { key: "impersonation", label: "Impersonation", shortLabel: "Cases", href: "/admin/impersonation", group: "Operations" },

  { key: "locations", label: "Countries & States", shortLabel: "Locations", href: "/admin/locations", group: "Catalog & Rewards" },
  { key: "location-requests", label: "Location Requests", shortLabel: "Loc Req", href: "/admin/location-requests", group: "Catalog & Rewards" },
  { key: "rewards", label: "Levels & Commissions", shortLabel: "Rewards", href: "/admin/rewards", group: "Catalog & Rewards" },
  { key: "withdrawals-config", label: "Withdrawal Tiers", shortLabel: "Tiers", href: "/admin/withdrawals-config", group: "Catalog & Rewards" },

  { key: "announcements", label: "Announcements", shortLabel: "Notify", href: "/admin/announcements", group: "Governance" },
  { key: "departments", label: "Departments", shortLabel: "Depts", href: "/admin/departments", group: "Governance" },
  { key: "team", label: "Staff & Roles", shortLabel: "Team", href: "/admin/team", group: "Governance" },
  { key: "audit-logs", label: "Audit Logs", shortLabel: "Audits", href: "/admin/audit-logs", group: "Governance" },
  { key: "settings", label: "Settings", shortLabel: "Settings", href: "/admin/settings", group: "Governance" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("vf_profiles")
    .select("role, roles, full_name")
    .eq("id", user.id)
    .maybeSingle();

  const customRole = await loadUserCustomRole(supabase, user.id);

  const role = normalizeRole(profile?.role);
  const roles = normalizeRoles(profile?.roles, profile?.role);
  if (!isAnyStaff(role, customRole, roles)) redirect("/dashboard");

  const visibleNav = NAV_ITEMS.filter((item) =>
    canAccessSectionWithCustomRole(role, item.key, customRole, roles)
  );
  const roleLabel = formatRoleLabel(role, customRole?.name, roles);

  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-100 md:flex-row">
      <AdminSidebar
        items={visibleNav}
        roleLabel={roleLabel}
        userEmail={user.email}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-800 bg-zinc-950 px-4 py-3 md:hidden">
          <Link href="/admin" className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
            <ShieldCheck className="h-4 w-4 text-zinc-300" />
            <span>VidFunds Admin</span>
          </Link>
          <span className="rounded border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[10px] uppercase tracking-wider text-zinc-400">
            {roleLabel}
          </span>
        </header>

        {/* Desktop top bar */}
        <header className="hidden h-14 items-center justify-between border-b border-zinc-800 bg-zinc-950 px-6 md:flex">
          <p className="text-xs text-zinc-400">Admin Console</p>
          <Link
            href="/dashboard"
            className="rounded-md border border-zinc-800 px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:bg-zinc-900 hover:text-white"
          >
            Creator view
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-24 md:px-8 md:py-7 md:pb-8">
          {children}
        </main>
      </div>

      <AdminMobileNav items={visibleNav} />
    </div>
  );
}