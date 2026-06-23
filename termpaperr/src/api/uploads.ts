import { apiRequest } from "./client";

export interface CoverUploadResponse {
  coverUrl: string;
}

export function uploadCover(file: File): Promise<CoverUploadResponse> {
  const body = new FormData();
  body.append("cover", file);
  return apiRequest<CoverUploadResponse>("/uploads/cover", {
    method: "POST",
    body,
  });
}
