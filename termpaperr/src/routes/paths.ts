export const ROUTES = {
  HOME: "/",
  MY_REGISTRATIONS: "/my-registrations",
  ADMIN: "/admin",
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];
