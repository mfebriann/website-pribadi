"use server";

import { revalidatePath, updateTag } from "next/cache";
import {
  removeBookmarkFolder,
  removeBookmarkLink,
  upsertBookmarkFolder,
  upsertBookmarkLink,
} from "@/lib/bookmarks";
import type { FolderIconKey } from "@/lib/bookmarks-utils";

export async function saveFolderAction(payload: {
  id?: string;
  name: string;
  description: string;
  icon: FolderIconKey;
}) {
  try {
    const result = await upsertBookmarkFolder(payload);
    if (!result.ok) {
      return result;
    }

    updateTag("bookmarks");
    revalidatePath("/");
    revalidatePath("/bookmarks");
    revalidatePath(`/bookmarks/${result.folder.id}`);
    return result;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to save folder.";
    return { ok: false as const, error: message };
  }
}

export async function deleteFolderAction(folderId: string) {
  try {
    const result = await removeBookmarkFolder(folderId);
    if (!result.ok) {
      return result;
    }

    updateTag("bookmarks");
    revalidatePath("/");
    revalidatePath("/bookmarks");
    revalidatePath(`/bookmarks/${folderId}`);
    return { ok: true as const };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete folder.";
    return { ok: false as const, error: message };
  }
}

export async function saveLinkAction(payload: {
  folderId: string;
  targetFolderId?: string;
  linkId?: string;
  title: string;
  url: string;
  description: string;
}) {
  try {
    const result = await upsertBookmarkLink(payload);
    if (!result.ok) {
      return result;
    }

    updateTag("bookmarks");
    revalidatePath("/");
    revalidatePath("/bookmarks");
    revalidatePath(`/bookmarks/${result.folderId}`);
    if (payload.folderId !== result.folderId) {
      revalidatePath(`/bookmarks/${payload.folderId}`);
    }
    return result;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to save bookmark link.";
    return { ok: false as const, error: message };
  }
}

export async function deleteLinkAction(folderId: string, linkId: string) {
  try {
    const result = await removeBookmarkLink(folderId, linkId);
    if (!result.ok) {
      return result;
    }

    updateTag("bookmarks");
    revalidatePath("/");
    revalidatePath("/bookmarks");
    revalidatePath(`/bookmarks/${folderId}`);
    return { ok: true as const };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to delete bookmark link.";
    return { ok: false as const, error: message };
  }
}
