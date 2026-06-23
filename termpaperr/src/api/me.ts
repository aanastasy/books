import type { UserApi } from "../types/user";
import { apiRequest } from "./client";

export function fetchMe(): Promise<UserApi> {
  return apiRequest<UserApi>("/me");
}
