export type UserRole = "admin" | "author" | "user";

export interface UserApi {
  id: string;
  name?: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}
