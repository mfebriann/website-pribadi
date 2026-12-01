export type BlogLanguage = "en" | "id";

export interface BlogPostMeta {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  category: string;
  language: BlogLanguage;
  tags: string[];
  coverImage: string;
  published: boolean;
  readingTime: string;
  readingMinutes: number;
  wordCount: number;
}

export interface BlogPost extends BlogPostMeta {
  content: string;
}

export const BLOG_CATEGORIES = [
  "Tech",
  "Sport",
  "Lifestyle",
  "Product",
  "Notes",
] as const;

export const BLOG_LANGUAGES: ReadonlyArray<{
  value: BlogLanguage;
  label: string;
  badge: string;
}> = [
  { value: "en", label: "EN — English", badge: "EN" },
  { value: "id", label: "ID — Bahasa Indonesia", badge: "ID" },
];

export const COVER_PRESETS = [
  {
    label: "Code & Terminal Desk",
    value: "/images/blog-claude-code.jpg",
  },
  {
    label: "Notebook & Plant",
    value: "/images/blog-laravel.jpg",
  },
  {
    label: "Mobile App UI",
    value: "/images/blog-flutter.jpg",
  },
  {
    label: "Sunlit Workspace",
    value: "/images/hero-desk.jpg",
  },
] as const;

export function normalizeLanguage(value: unknown): BlogLanguage {
  if (typeof value !== "string") return "en";
  const normalized = value.trim().toLowerCase();
  if (
    normalized === "id" ||
    normalized === "indonesia" ||
    normalized === "indonesian"
  ) {
    return "id";
  }
  return "en";
}

export function getLanguageBadgeLabel(language: BlogLanguage): string {
  return language === "id" ? "ID" : "EN";
}

export function slugifyTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export function formatDisplayDate(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (!match) return dateStr;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month, day));

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function getReadingStats(markdown: string): {
  minutes: number;
  words: number;
  label: string;
} {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`\-\[\]()]/g, " ")
    .trim();
  const words = plain ? plain.split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return {
    minutes,
    words,
    label: `${minutes} min read`,
  };
}

export function estimateReadingTime(markdown: string): string {
  return getReadingStats(markdown).label;
}
