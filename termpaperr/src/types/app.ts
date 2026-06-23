export type AuthMode = "login" | "register";

export type BookFormMode = "create" | "edit";

export const AUTH_MODES = {
  LOGIN: "login",
  REGISTER: "register",
} as const satisfies Record<string, AuthMode>;
