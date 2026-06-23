import type { UserRole } from "../types/user";

export const ROLES = {
  ADMIN: "admin",
  AUTHOR: "author",
  USER: "user",
} as const satisfies Record<string, UserRole>;

const ROLE_LABELS: Record<UserRole, string> = {
  [ROLES.ADMIN]: "Адмін",
  [ROLES.AUTHOR]: "Автор",
  [ROLES.USER]: "Користувач",
};

export function formatRoleLabel(role: UserRole | string): string {
  return ROLE_LABELS[role as UserRole] ?? role;
}

export function isAdminRole(role: UserRole | string | null): boolean {
  return role === ROLES.ADMIN;
}

export function isAuthorRole(role: UserRole | string | null): boolean {
  return role === ROLES.AUTHOR;
}

export function isUserRole(role: UserRole | string | null): boolean {
  return role === ROLES.USER;
}
