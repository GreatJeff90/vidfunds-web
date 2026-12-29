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

export interface CustomRolePermissions {
  id: string;
  name?: string | null;
  departmentId?: string | null;
  allowedSections: AdminSectionKey[];
  allowedActions?: string[];
  isActive?: boolean;
}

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

const SECTION_SET = new Set<string>(ALL_ADMIN_SECTIONS);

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

export function normalizeRoles(
  rawRoles: unknown,
  fallbackRole?: string | null
): AdminRole[] {
  const set = new Set<AdminRole>();

  if (Array.isArray(rawRoles)) {
    for (const item of rawRoles) {
      const normalized = normalizeRole(
        typeof item === "string" ? item : String(item ?? "")
      );
      if (normalized !== "user") {
        set.add(normalized);
      }
    }
  }

  const primary = normalizeRole(fallbackRole);
  if (primary !== "user") {
    set.add(primary);
  }

  return Array.from(set);
}

export function getPrimaryRole(roles: AdminRole[]): AdminRole {
  if (roles.includes("super_admin")) return "super_admin";
  if (roles.length === 0) return "user";

  let best: AdminRole = roles[0];
  for (const r of roles) {
    if (ROLE_RANK[r] > ROLE_RANK[best]) {
      best = r;
    }
  }
  return best;
}

export function hasMinRole(role: AdminRole, minRole: AdminRole): boolean {
  return ROLE_RANK[role] >= ROLE_RANK[minRole];
}

export function hasMinRoles(roles: AdminRole[], minRole: AdminRole): boolean {
  if (roles.includes("super_admin")) return true;
  return roles.some((r) => ROLE_RANK[r] >= ROLE_RANK[minRole]);
}

export function isAnyStaff(
  role: AdminRole,
  customRole?: CustomRolePermissions | null,
  roles?: AdminRole[]
): boolean {
  if (role !== "user") return true;
  if (roles?.some((r) => r !== "user")) return true;
  return Boolean(
    customRole &&
      customRole.isActive !== false &&
      customRole.allowedSections.length > 0
  );
}

export function canAccessSection(
  role: AdminRole,
  section: AdminSectionKey
): boolean {
  if (role === "super_admin") return true;
  return ROLE_SECTIONS[role]?.includes(section) ?? false;
}

export function canAccessSectionWithCustomRole(
  role: AdminRole,
  section: AdminSectionKey,
  customRole?: CustomRolePermissions | null,
  roles?: AdminRole[]
): boolean {
  const effectiveRoles =
    roles && roles.length > 0 ? roles : role !== "user" ? [role] : [];

  if (role === "super_admin" || effectiveRoles.includes("super_admin")) {
    return true;
  }

  if (customRole && customRole.isActive !== false) {
    if (customRole.allowedSections.includes(section)) {
      return true;
    }
  }

  if (effectiveRoles.some((r) => ROLE_SECTIONS[r]?.includes(section))) {
    return true;
  }

  return ROLE_SECTIONS[role]?.includes(section) ?? false;
}

export function canPerformCustomAction(
  role: AdminRole,
  action: string,
  customRole?: CustomRolePermissions | null,
  roles?: AdminRole[]
): boolean {
  if (role === "super_admin" || roles?.includes("super_admin")) return true;
  if (!customRole || customRole.isActive === false) return false;
  return (customRole.allowedActions ?? []).includes(action);
}

function parseSectionsList(raw: unknown): AdminSectionKey[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => String(item).trim())
    .filter((key): key is AdminSectionKey => SECTION_SET.has(key));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function loadUserCustomRole(
  supabase: any,
  userId: string
): Promise<CustomRolePermissions | null> {
  const { data: profile } = await supabase
    .from("vf_profiles")
    .select("custom_role_id")
    .eq("id", userId)
    .maybeSingle();

  const customRoleId =
    typeof profile?.custom_role_id === "string" ? profile.custom_role_id : null;
  if (!customRoleId) return null;

  const { data: roleRow } = await supabase
    .from("vf_custom_roles")
    .select(
      "id, name, department_id, allowed_sections, allowed_actions, is_active"
    )
    .eq("id", customRoleId)
    .maybeSingle();

  if (!roleRow) return null;

  return {
    id: String(roleRow.id),
    name: typeof roleRow.name === "string" ? roleRow.name : null,
    departmentId:
      typeof roleRow.department_id === "string" ? roleRow.department_id : null,
    allowedSections: parseSectionsList(roleRow.allowed_sections),
    allowedActions: Array.isArray(roleRow.allowed_actions)
      ? roleRow.allowed_actions.map((a: unknown) => String(a))
      : [],
    isActive: roleRow.is_active === false ? false : true,
  };
}

export function formatRoleLabel(
  role: AdminRole,
  customRoleName?: string | null,
  roles?: AdminRole[]
): string {
  const normalizedList =
    roles && roles.length > 0 ? roles : role !== "user" ? [role] : [];

  if (normalizedList.includes("super_admin")) {
    return "Super Admin";
  }

  if (normalizedList.length > 1) {
    const labels = normalizedList.map((r) => formatRoleLabel(r));
    return customRoleName?.trim()
      ? `${labels.join(" + ")} (${customRoleName.trim()})`
      : labels.join(" + ");
  }

  if (customRoleName && customRoleName.trim()) {
    return customRoleName.trim();
  }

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