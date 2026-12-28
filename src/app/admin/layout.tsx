import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Bell,
  Building2,
  CheckSquare,
  Coins,
  CreditCard,
  FileText,
  Globe,
  Headphones,
  LayoutDashboard,
  MapPin,
  Megaphone,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
  Video,
  Wallet,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  canAccessSection,
  isAnyStaff,
  normalizeRole,
  type AdminSectionKey,
} from "@/lib/auth/roles";
import AdminMobileNav, { type AdminNavItem } from "./AdminMobileNav";
export const instant = false;

const NAV_ITEMS: (AdminNavItem & { icon: typeof LayoutDashboard })[] = [
  {
    key: "overview",
    label: "Overview",
    shortLabel: "Home",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    key: "verifications",
    label: "Verifications",
    shortLabel: "Verify",
    href: "/admin/verifications",
    icon: CheckSquare,
  },
  {
    key: "campaigns",
    label: "Campaigns",
    shortLabel: "Campaigns",
    href: "/admin/campaigns",
    icon: Megaphone,
  },
  {
    key: "reviews",
    label: "Video Reviews",
    shortLabel: "Reviews",
    href: "/admin/reviews",
    icon: Video,
  },
  {
    key: "payouts",
    label: "Payout Agents",
    shortLabel: "Payouts",
    href: "/admin/payouts",
    icon: Wallet,
  },
  {
    key: "support",
    label: "Support Desk",
    shortLabel: "Support",
    href: "/admin/support",
    icon: Headphones,
  },
  {
    key: "impersonation",
    label: "Impersonation",
    shortLabel: "Cases",
    href: "/admin/impersonation",
    icon: ShieldAlert,
  },
  {
    key: "locations",
    label: "Countries & States",
    shortLabel: "Locations",
    href: "/admin/locations",
    icon: Globe,
  },
  {
    key: "location-requests",
    label: "Location Requests",
    shortLabel: "Loc Req",
    href: "/admin/location-requests",
    icon: MapPin,
  },
  {
    key: "rewards",
    label: "Levels & Commissions",
    shortLabel: "Rewards",
    href: "/admin/rewards",
    icon: Coins,
  },
  {
    key: "withdrawals-config",
    label: "Withdrawal Tiers",
    shortLabel: "Tiers",
    href: "/admin/withdrawals-config",
    icon: CreditCard,
  },
  {
    key: "announcements",
    label: "Announcements",
    shortLabel: "Notify",
    href: "/admin/announcements",
    icon: Bell,
  },
  {
    key: "departments",
    label: "Departments & Roles",
    shortLabel: "Depts",
    href: "/admin/departments",
    icon: Building2,
  },
  {
    key: "team",
    label: "Staff & Roles",
    shortLabel: "Team",
    href: "/admin/team",
    icon: Users,
  },
  {
    key: "audit-logs",
    label: "Audit Logs",
    shortLabel: "Audits",
    href: "/admin/audit-logs",
    icon: FileText,
  },
  {
    key: "settings",
    label: "System Settings",
    shortLabel: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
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
    .select("role, full_name")
    .eq("id", user.id)
    .maybeSingle();

  const role = normalizeRole(profile?.role);
  if (!isAnyStaff(role)) redirect("/dashboard");

  const visibleNav = NAV_ITEMS.filter((item) => canAccessSection(role, item.key));
  const mobileNavItems: AdminNavItem[] = visibleNav.map(
    ({ key, label, shortLabel, href }) => ({ key, label, shortLabel, href })
  );

  return (
    <div className="min-h-screen bg-[#070112] text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 pt-4 pb-28 md:flex-row md:gap-6 md:py-6 md:pb-6">
        {/* Mobile Top Header */}
        <header className="flex items-center justify-between rounded-2xl border border-purple-500/25 bg-[#110524] px-4 py-3 md:hidden">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-fuchsia-400" />
            <p className="text-sm font-extrabold">VidFunds Admin</p>
          </div>
          <span className="rounded-lg bg-purple-950 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-purple-200">
            {role.replace("_", " ")}
          </span>
        </header>

        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 space-y-4 rounded-3xl border border-purple-500/25 bg-[#110524] p-4 md:block md:self-start">
          <div className="flex items-center gap-2.5 border-b border-purple-500/20 pb-3">
            <ShieldCheck className="h-5 w-5 text-fuchsia-400" />
            <div>
              <p className="text-sm font-extrabold">VidFunds Admin</p>
              <p className="text-[11px] uppercase tracking-wider text-purple-300">
                {role.replace("_", " ")}
              </p>
            </div>
          </div>

          <nav className="space-y-1">
            {visibleNav.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold text-purple-100 transition hover:bg-purple-600/25 hover:text-white"
                >
                  <Icon className="h-4 w-4 text-fuchsia-300" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <AdminMobileNav items={mobileNavItems} />
    </div>
  );
}