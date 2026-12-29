export function youtubeVideoId(value: string | undefined) {
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  const host = url.hostname.replace(/^www\./, "");
  const path = url.pathname.replace(/\/$/, "");
  let id: string | null = null;
  if (host === "youtu.be") {
    id = path.slice(1);
  } else if (host === "youtube.com" || host === "m.youtube.com") {
    id =
      path === "/watch"
        ? url.searchParams.get("v")
        : (path.match(/^\/(?:embed|shorts|live)\/([^/]+)$/)?.[1] ?? null);
  } else if (host === "youtube-nocookie.com" && path.startsWith("/embed/")) {
    id = path.slice("/embed/".length);
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}
