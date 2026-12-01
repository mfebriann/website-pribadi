export type FolderIconKey =
  | "palette"
  | "code"
  | "wrench"
  | "book"
  | "sparkles"
  | "folder";

export interface BookmarkLink {
  id: string;
  title: string;
  url: string;
  description: string;
  createdAt: string;
}

export interface BookmarkFolder {
  id: string;
  name: string;
  description: string;
  icon: FolderIconKey;
  links: BookmarkLink[];
}

export const FOLDER_ICON_OPTIONS: ReadonlyArray<{
  value: FolderIconKey;
  label: string;
}> = [
  { value: "palette", label: "Design / Palette" },
  { value: "code", label: "Tech / Code" },
  { value: "wrench", label: "Tools / Utilities" },
  { value: "book", label: "Reading / Docs" },
  { value: "sparkles", label: "Inspiration" },
  { value: "folder", label: "General Folder" },
];

export function normalizeFolderIcon(value: unknown): FolderIconKey {
  if (typeof value !== "string") return "folder";
  const found = FOLDER_ICON_OPTIONS.find((item) => item.value === value);
  return found?.value ?? "folder";
}

export function normalizeBookmarkUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function extractDomain(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function getFaviconUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(parsed.hostname)}&sz=64`;
  } catch {
    return null;
  }
}

export function slugifyBookmarkId(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
