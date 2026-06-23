const LOCAL_COVERS_PATH_PREFIX = "/uploads/covers/";

export function toCoverImageSrc(coverUrl: string): string {
  if (!coverUrl) {
    return "";
  }

  try {
    const parsed = new URL(coverUrl);
    if (parsed.pathname.startsWith(LOCAL_COVERS_PATH_PREFIX)) {
      return parsed.pathname;
    }
  } catch {
    if (coverUrl.startsWith(LOCAL_COVERS_PATH_PREFIX)) {
      return coverUrl;
    }
  }

  return coverUrl;
}
