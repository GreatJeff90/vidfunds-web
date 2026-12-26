export type AdminRole = "user" | "moderator" | "finance_admin" | "super_admin";

const ROLE_RANK: Record<AdminRole, number> = {
  user: 1,
  moderator: 2,
  finance_admin: 3,
  super_admin: 4,
};

export function normalizeRole(raw: string | null | undefined): AdminRole {
  if (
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

export function formatRoleLabel(role: AdminRole): string {
  switch (role) {
    case "super_admin":
      return "Super Admin";
    case "finance_admin":
      return "Finance Admin";
    case "moderator":
      return "Moderator";
    default:
      return "Creator";
  }
}