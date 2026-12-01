"use server";

import { revalidatePath, updateTag } from "next/cache";
import { deletePostFile, writePostFile } from "@/lib/blog";
import {
  type BlogLanguage,
  isValidSlug,
  normalizeLanguage,
  slugifyTitle,
} from "@/lib/blog-utils";

export interface SavePostPayload {
  originalSlug?: string;
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  category: string;
  language: BlogLanguage;
  tags: string[];
  coverImage: string;
  published: boolean;
  content: string;
}

export async function savePostAction(
  payload: SavePostPayload
): Promise<{ ok: true; slug: string } | { ok: false; error: string }> {
  const title = payload.title.trim();
  if (!title) {
    return { ok: false, error: "Article title is required." };
  }

  const rawSlug = payload.slug.trim() || slugifyTitle(title);
  const slug = slugifyTitle(rawSlug);
  if (!slug || !isValidSlug(slug)) {
    return {
      ok: false,
      error: "Please enter a valid URL slug (letters, numbers, and hyphens).",
    };
  }

  const content = payload.content.trim();
  if (!content) {
    return { ok: false, error: "Article content cannot be empty." };
  }

  const excerpt =
    payload.excerpt.trim() ||
    content
      .replace(/^#+\s+(.+?)\s*$/gm, "$1.")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/[#>*_`\[\]()]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 150);

  const date = payload.date.trim() || new Date().toISOString().slice(0, 10);

  try {
    const result = await writePostFile({
      slug,
      originalSlug: payload.originalSlug,
      title,
      date,
      excerpt,
      category: payload.category.trim() || "Tech",
      language: normalizeLanguage(payload.language),
      tags: payload.tags.map((t) => t.trim()).filter(Boolean),
      coverImage: payload.coverImage.trim() || "/images/blog-laravel.jpg",
      published: payload.published,
      content,
    });

    if (!result.ok) {
      return result;
    }

    updateTag("blog-posts");
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath("/sitemap.xml");
    revalidatePath(`/blog/${result.slug}`);
    if (payload.originalSlug && payload.originalSlug !== result.slug) {
      revalidatePath(`/blog/${payload.originalSlug}`);
    }

    return { ok: true, slug: result.slug };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to save article.";
    return { ok: false, error: message };
  }
}

export async function deletePostAction(
  slug: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const result = await deletePostFile(slug);
  if (!result.ok) {
    return result;
  }

  updateTag("blog-posts");
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  revalidatePath(`/blog/${slug}`);
  return { ok: true };
}
