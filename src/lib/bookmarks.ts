import fs from "node:fs/promises";
import path from "node:path";
import { cacheLife, cacheTag } from "next/cache";
import {
  type BookmarkFolder,
  type BookmarkLink,
  type FolderIconKey,
  normalizeBookmarkUrl,
  normalizeFolderIcon,
  slugifyBookmarkId,
} from "./bookmarks-utils";

const BOOKMARKS_FILE = path.join(process.cwd(), "content", "bookmarks.json");

function sanitizeLink(raw: unknown): BookmarkLink | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const title = typeof record.title === "string" ? record.title.trim() : "";
  const url =
    typeof record.url === "string" ? normalizeBookmarkUrl(record.url) : null;
  if (!title || !url) return null;

  const id =
    typeof record.id === "string" && record.id.trim()
      ? record.id.trim()
      : slugifyBookmarkId(title) || `link-${Date.now()}`;
  const description =
    typeof record.description === "string" ? record.description.trim() : "";
  const createdAt =
    typeof record.createdAt === "string" && record.createdAt.trim()
      ? record.createdAt.trim()
      : "2026-11-28";

  return { id, title, url, description, createdAt };
}

function sanitizeFolder(raw: unknown): BookmarkFolder | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const name = typeof record.name === "string" ? record.name.trim() : "";
  if (!name) return null;

  const id =
    typeof record.id === "string" && record.id.trim()
      ? record.id.trim()
      : slugifyBookmarkId(name) || `folder-${Date.now()}`;
  const description =
    typeof record.description === "string" ? record.description.trim() : "";
  const icon = normalizeFolderIcon(record.icon);
  const links = Array.isArray(record.links)
    ? record.links
        .map(sanitizeLink)
        .filter((link): link is BookmarkLink => link !== null)
    : [];

  return { id, name, description, icon, links };
}

async function readFoldersRaw(): Promise<BookmarkFolder[]> {
  try {
    const content = await fs.readFile(BOOKMARKS_FILE, "utf8");
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(sanitizeFolder)
      .filter((folder): folder is BookmarkFolder => folder !== null);
  } catch {
    return [];
  }
}

async function writeFoldersRaw(folders: BookmarkFolder[]): Promise<void> {
  await fs.mkdir(path.dirname(BOOKMARKS_FILE), { recursive: true });
  await fs.writeFile(
    BOOKMARKS_FILE,
    JSON.stringify(folders, null, 2) + "\n",
    "utf8"
  );
}

export async function getAllBookmarkFolders(): Promise<BookmarkFolder[]> {
  "use cache";
  cacheTag("bookmarks");
  cacheLife("max");

  return readFoldersRaw();
}

export async function getFeaturedBookmarkFolders(
  limit = 3
): Promise<BookmarkFolder[]> {
  "use cache";
  cacheTag("bookmarks");
  cacheLife("max");

  const folders = await readFoldersRaw();
  return folders.slice(0, limit);
}

export async function getBookmarkFolderById(
  folderId: string
): Promise<BookmarkFolder | null> {
  "use cache";
  cacheTag("bookmarks");
  cacheLife("max");

  const folders = await readFoldersRaw();
  return folders.find((folder) => folder.id === folderId) ?? null;
}

export async function upsertBookmarkFolder(input: {
  id?: string;
  name: string;
  description: string;
  icon: FolderIconKey;
}): Promise<
  { ok: true; folder: BookmarkFolder } | { ok: false; error: string }
> {
  const name = input.name.trim();
  if (!name) {
    return { ok: false, error: "Folder name is required." };
  }

  const folders = await readFoldersRaw();
  const icon = normalizeFolderIcon(input.icon);
  const existingIndex = input.id
    ? folders.findIndex((folder) => folder.id === input.id)
    : -1;

  if (existingIndex >= 0) {
    const updated: BookmarkFolder = {
      ...folders[existingIndex],
      name,
      description: input.description.trim(),
      icon,
    };
    folders[existingIndex] = updated;
    await writeFoldersRaw(folders);
    return { ok: true, folder: updated };
  }

  const baseId = slugifyBookmarkId(name) || `folder-${Date.now()}`;
  let uniqueId = baseId;
  let counter = 2;
  while (folders.some((folder) => folder.id === uniqueId)) {
    uniqueId = `${baseId}-${counter}`;
    counter += 1;
  }

  const created: BookmarkFolder = {
    id: uniqueId,
    name,
    description: input.description.trim(),
    icon,
    links: [],
  };

  await writeFoldersRaw([...folders, created]);
  return { ok: true, folder: created };
}

export async function removeBookmarkFolder(
  folderId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const folders = await readFoldersRaw();
  const filtered = folders.filter((folder) => folder.id !== folderId);
  if (filtered.length === folders.length) {
    return { ok: false, error: "Folder not found." };
  }

  await writeFoldersRaw(filtered);
  return { ok: true };
}

export async function upsertBookmarkLink(input: {
  folderId: string;
  targetFolderId?: string;
  linkId?: string;
  title: string;
  url: string;
  description: string;
}): Promise<
  | { ok: true; folderId: string; link: BookmarkLink }
  | { ok: false; error: string }
> {
  const normalizedUrl = normalizeBookmarkUrl(input.url);
  if (!normalizedUrl) {
    return { ok: false, error: "Please enter a valid http/https URL." };
  }

  const title = input.title.trim();
  if (!title) {
    return { ok: false, error: "Link title is required." };
  }

  const folders = await readFoldersRaw();
  const sourceIndex = folders.findIndex((f) => f.id === input.folderId);
  const destinationId = input.targetFolderId?.trim() || input.folderId;
  const destIndex = folders.findIndex((f) => f.id === destinationId);

  if (destIndex < 0) {
    return { ok: false, error: "Selected folder was not found." };
  }

  if (input.linkId && sourceIndex >= 0) {
    const sourceLinks = folders[sourceIndex].links;
    const linkIndex = sourceLinks.findIndex((l) => l.id === input.linkId);

    if (linkIndex >= 0) {
      const existing = sourceLinks[linkIndex];
      const updatedLink: BookmarkLink = {
        ...existing,
        title,
        url: normalizedUrl,
        description: input.description.trim(),
      };

      if (sourceIndex === destIndex) {
        folders[sourceIndex].links[linkIndex] = updatedLink;
      } else {
        folders[sourceIndex].links.splice(linkIndex, 1);
        folders[destIndex].links.unshift(updatedLink);
      }

      await writeFoldersRaw(folders);
      return { ok: true, folderId: destinationId, link: updatedLink };
    }
  }

  const baseId = slugifyBookmarkId(title) || `link-${Date.now()}`;
  const destLinks = folders[destIndex].links;
  let uniqueId = baseId;
  let counter = 2;
  while (destLinks.some((l) => l.id === uniqueId)) {
    uniqueId = `${baseId}-${counter}`;
    counter += 1;
  }

  const createdLink: BookmarkLink = {
    id: uniqueId,
    title,
    url: normalizedUrl,
    description: input.description.trim(),
    createdAt: new Date().toISOString().slice(0, 10),
  };

  folders[destIndex].links.unshift(createdLink);
  await writeFoldersRaw(folders);
  return { ok: true, folderId: destinationId, link: createdLink };
}

export async function removeBookmarkLink(
  folderId: string,
  linkId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const folders = await readFoldersRaw();
  const folderIndex = folders.findIndex((f) => f.id === folderId);
  if (folderIndex < 0) {
    return { ok: false, error: "Folder not found." };
  }

  const prevCount = folders[folderIndex].links.length;
  folders[folderIndex].links = folders[folderIndex].links.filter(
    (link) => link.id !== linkId
  );

  if (folders[folderIndex].links.length === prevCount) {
    return { ok: false, error: "Bookmark link not found." };
  }

  await writeFoldersRaw(folders);
  return { ok: true };
}
