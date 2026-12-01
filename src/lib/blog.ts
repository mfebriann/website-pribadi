import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { cacheLife, cacheTag } from "next/cache";
import {
  type BlogLanguage,
  type BlogPost,
  type BlogPostMeta,
  getReadingStats,
  isValidSlug,
  normalizeLanguage,
} from "./blog-utils";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

function resolvePostPath(slug: string): string | null {
  if (!isValidSlug(slug)) return null;
  const target = path.resolve(BLOG_DIR, `${slug}.md`);
  if (!target.startsWith(`${BLOG_DIR}${path.sep}`)) {
    return null;
  }
  return target;
}

function normalizePost(slug: string, raw: string): BlogPost {
  const { data, content } = matter(raw);
  const title =
    typeof data.title === "string" && data.title.trim()
      ? data.title.trim()
      : slug;
  const date =
    typeof data.date === "string" && data.date.trim()
      ? data.date.trim()
      : "2026-01-01";
  const excerpt =
    typeof data.excerpt === "string" && data.excerpt.trim()
      ? data.excerpt.trim()
      : content.trim().slice(0, 140);
  const category =
    typeof data.category === "string" && data.category.trim()
      ? data.category.trim()
      : "Tech";
  const language: BlogLanguage =
    typeof data.isEnglish === "boolean"
      ? data.isEnglish
        ? "en"
        : "id"
      : normalizeLanguage(data.language);
  const tags = Array.isArray(data.tags)
    ? data.tags.map((item) => String(item).trim()).filter(Boolean)
    : [];
  const coverImage =
    typeof data.coverImage === "string" && data.coverImage.trim()
      ? data.coverImage.trim()
      : "/images/blog-laravel.jpg";
  const published = data.published !== false;
  const reading = getReadingStats(content);

  return {
    slug,
    title,
    date,
    excerpt,
    category,
    language,
    tags,
    coverImage,
    published,
    readingTime: reading.label,
    readingMinutes: reading.minutes,
    wordCount: reading.words,
    content: content.trim(),
  };
}

export async function getAllPosts(
  options: { includeDrafts?: boolean } = {}
): Promise<BlogPostMeta[]> {
  "use cache";
  cacheTag("blog-posts");
  cacheLife("max");

  const includeDrafts = options.includeDrafts ?? false;

  try {
    await fs.mkdir(BLOG_DIR, { recursive: true });
    const entries = await fs.readdir(BLOG_DIR, { withFileTypes: true });
    const mdFiles = entries.filter(
      (entry) => entry.isFile() && entry.name.endsWith(".md")
    );

    const posts = await Promise.all(
      mdFiles.map(async (entry) => {
        const slug = entry.name.replace(/\.md$/, "");
        const fullPath = path.join(BLOG_DIR, entry.name);
        const raw = await fs.readFile(fullPath, "utf8");
        const post = normalizePost(slug, raw);
        return {
          slug: post.slug,
          title: post.title,
          date: post.date,
          excerpt: post.excerpt,
          category: post.category,
          language: post.language,
          tags: post.tags,
          coverImage: post.coverImage,
          published: post.published,
          readingTime: post.readingTime,
          readingMinutes: post.readingMinutes,
          wordCount: post.wordCount,
        } satisfies BlogPostMeta;
      })
    );

    return posts
      .filter((post) => includeDrafts || post.published)
      .sort((a, b) => b.date.localeCompare(a.date));
  } catch {
    return [];
  }
}

export async function getLatestPublishedPosts(
  limit = 3
): Promise<BlogPostMeta[]> {
  "use cache";
  cacheTag("blog-posts");
  cacheLife("max");

  const posts = await getAllPosts({ includeDrafts: false });
  return posts.slice(0, limit);
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  "use cache";
  cacheTag("blog-posts");
  cacheLife("max");

  const target = resolvePostPath(slug);
  if (!target) return null;

  try {
    const raw = await fs.readFile(target, "utf8");
    return normalizePost(slug, raw);
  } catch {
    return null;
  }
}

export async function writePostFile(input: {
  slug: string;
  originalSlug?: string;
  title: string;
  date: string;
  excerpt: string;
  category: string;
  language: BlogLanguage;
  tags: string[];
  coverImage: string;
  published: boolean;
  content: string;
}): Promise<{ ok: true; slug: string } | { ok: false; error: string }> {
  const target = resolvePostPath(input.slug);
  if (!target) {
    return {
      ok: false,
      error: "Slug must use lowercase letters, numbers, and hyphens only.",
    };
  }

  await fs.mkdir(BLOG_DIR, { recursive: true });

  const isRenaming = input.originalSlug && input.originalSlug !== input.slug;
  if (!input.originalSlug || isRenaming) {
    try {
      await fs.access(target);
      return {
        ok: false,
        error: `An article with slug "${input.slug}" already exists.`,
      };
    } catch {
      // Target does not exist, safe to create
    }
  }

  const frontmatter = matter.stringify(input.content.trim() + "\n", {
    title: input.title.trim(),
    date: input.date.trim(),
    excerpt: input.excerpt.trim(),
    category: input.category.trim() || "Tech",
    language: input.language,
    tags: input.tags,
    coverImage: input.coverImage.trim() || "/images/blog-laravel.jpg",
    published: input.published,
  });

  await fs.writeFile(target, frontmatter, "utf8");

  if (isRenaming && input.originalSlug) {
    const oldTarget = resolvePostPath(input.originalSlug);
    if (oldTarget) {
      await fs.unlink(oldTarget).catch(() => undefined);
    }
  }

  return { ok: true, slug: input.slug };
}

export async function deletePostFile(
  slug: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const target = resolvePostPath(slug);
  if (!target) {
    return { ok: false, error: "Invalid article slug." };
  }

  try {
    await fs.unlink(target);
    return { ok: true };
  } catch {
    return { ok: false, error: "Article file could not be deleted." };
  }
}
