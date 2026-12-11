export function extractYouTubeId(value: string): string | null {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    let id: string | null = null;
    if (host === "youtu.be") id = url.pathname.split("/").filter(Boolean)[0] ?? null;
    else if (host === "youtube.com" || host.endsWith(".youtube.com")) {
      if (url.pathname.startsWith("/embed/")) id = url.pathname.split("/")[2] ?? null;
      else if (url.pathname.startsWith("/shorts/")) id = url.pathname.split("/")[2] ?? null;
      else if (url.pathname === "/watch") id = url.searchParams.get("v");
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}

export function youtubeThumbnail(id: string) {
  return `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`;
}
