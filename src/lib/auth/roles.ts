export type AdminRole =
  | "user"
  | "support_agent"
  | "payout_agent"
  | "video_reviewer"
  | "verification_officer"
  | "campaign_manager"
  | "moderator"
  | "finance_admin"
  | "super_admin";

export type AdminSectionKey =
  | "overview"
  | "verifications"
  | "campaigns"
  | "reviews"
  | "payouts"
  | "support"
  | "impersonation"
  | "locations"
  | "location-requests"
  | "rewards"
  | "withdrawals-config"
  | "announcements"
  | "departments"
  | "team"
  | "audit-logs"
  | "settings";

export const ASSIGNABLE_STAFF_ROLES: { value: AdminRole; label: string }[] = [
  { value: "user", label: "Creator" },
  { value: "campaign_manager", label: "Campaign Manager" },
  { value: "verification_officer", label: "Verification Officer" },
  { value: "video_reviewer", label: "Video Reviewer" },
  { value: "payout_agent", label: "Payout Agent" },
  { value: "support_agent", label: "Customer Support Agent" },
  { value: "moderator", label: "Moderator" },
  { value: "finance_admin", label: "Finance Admin" },
  { value: "super_admin", label: "Super Admin" },
];

const ROLE_RANK: Record<AdminRole, number> = {
  user: 1,
  support_agent: 2,
  payout_agent: 2,
  video_reviewer: 2,
  verification_officer: 2,
  campaign_manager: 2,
  moderator: 2,
  finance_admin: 3,
  super_admin: 4,
};

const ALL_ADMIN_SECTIONS: AdminSectionKey[] = [
  "overview",
  "verifications",
  "campaigns",
  "reviews",
  "payouts",
  "support",
  "impersonation",
  "locations",
  "location-requests",
  "rewards",
  "withdrawals-config",
  "announcements",
  "departments",
  "team",
  "audit-logs",
  "settings",
];

const ROLE_SECTIONS: Record<AdminRole, AdminSectionKey[]> = {
  user: [],
  support_agent: ["overview", "support", "announcements"],
  payout_agent: ["overview", "payouts"],
  video_reviewer: ["overview", "reviews", "impersonation"],
  verification_officer: ["overview", "verifications", "location-requests"],
  campaign_manager: ["overview", "campaigns", "announcements"],
  moderator: [
    "overview",
    "verifications",
    "campaigns",
    "reviews",
    "impersonation",
    "location-requests",
    "announcements",
  ],
  finance_admin: [
    "overview",
    "payouts",
    "support",
    "rewards",
    "withdrawals-config",
  ],
  super_admin: ALL_ADMIN_SECTIONS,
};

export function normalizeRole(raw: string | null | undefined): AdminRole {
  if (
    raw === "support_agent" ||
    raw === "payout_agent" ||
    raw === "video_reviewer" ||
    raw === "verification_officer" ||
    raw === "campaign_manager" ||
    raw === "moderator" ||
    raw === "finance_admin" ||
    raw === "super_admin"
  ) {
    return raw;
  }
  return "user";
}

export function hasMinRole(role: AdminRole, minRole: AdminRole): boolean {
  return ROLE_RANK[role] >= ROLE_RANK[minRole];
}

export function isAnyStaff(role: AdminRole): boolean {
  return role !== "user";
}

export function canAccessSection(
  role: AdminRole,
  section: AdminSectionKey
): boolean {
  if (role === "super_admin") return true;
  return ROLE_SECTIONS[role]?.includes(section) ?? false;
}

export function formatRoleLabel(role: AdminRole): string {
  switch (role) {
    case "super_admin":
      return "Super Admin";
    case "finance_admin":
      return "Finance Admin";
    case "moderator":
      return "Moderator";
    case "campaign_manager":
      return "Campaign Manager";
    case "verification_officer":
      return "Verification Officer";
    case "video_reviewer":
      return "Video Reviewer";
    case "payout_agent":
      return "Payout Agent";
    case "support_agent":
      return "Customer Support Agent";
    default:
      return "Creator";
  }
}