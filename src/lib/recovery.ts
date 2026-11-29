export const PASSWORD_RESET_REDIRECT =
  "https://englishclasseswcami-droid.github.io/planificador-cami/reset/";

export type AuthCallbackKind = "hash" | "code";

export function classifyAuthCallback(url: string): AuthCallbackKind | null {
  const parsed = new URL(url, "https://planner.local");
  const hash = new URLSearchParams(parsed.hash.replace(/^#/, ""));
  const search = parsed.searchParams;
  if (hash.get("type") === "recovery" || search.get("type") === "recovery") return "hash";
  if (search.get("code")) return "code";
  return null;
}

export function isResetPath(pathname: string) {
  const normalized = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return normalized.endsWith("/reset/");
}

export function shouldLeaveForReset(href: string, pathname: string) {
  return classifyAuthCallback(href) !== null && !isResetPath(pathname);
}

export function resetUrlPreservingCallback(href: string) {
  const parsed = new URL(href, "https://planner.local");
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return `${base}/reset/${parsed.search}${parsed.hash}`;
}
