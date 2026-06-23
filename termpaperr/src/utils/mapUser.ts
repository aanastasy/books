import type { User, UserApi } from "../types/user";

export function mapUserFromApi(data: UserApi): User {
  return {
    id: data.id,
    name: data.name ?? "",
    email: data.email,
    role: data.role,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}
