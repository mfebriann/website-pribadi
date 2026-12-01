import Link from "next/link";
import { Calendar, Clock, Globe } from "lucide-react";
import { CoverImage } from "@/components/cover-image";
import {
  type BlogPostMeta,
  formatDisplayDate,
  getLanguageBadgeLabel,
} from "@/lib/blog-utils";

export function BlogCard({
  post,
  showDraftBadge = false,
  priority = false,
}: {
  post: BlogPostMeta;
  showDraftBadge?: boolean;
  priority?: boolean;
}) {
  const languageLabel = getLanguageBadgeLabel(post.language);

  return (
    <Link
      href={`/blog/${post.slug}`}
      data-reveal-item
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm dark:hover:border-slate-700"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border/60 bg-muted">
        <CoverImage
          src={post.coverImage}
          alt={post.title}
          priority={priority}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              <Globe className="size-3 shrink-0" />
              <span>{languageLabel}</span>
            </span>
          </div>

          {showDraftBadge && !post.published && (
            <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
              Draft
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="size-3.5 shrink-0" />
            <time dateTime={post.date}>{formatDisplayDate(post.date)}</time>
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5 shrink-0" />
            <span>{post.readingTime}</span>
          </span>
        </div>

        <h3 className="mt-2.5 text-base font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-blue-600 sm:text-[17px] dark:group-hover:text-blue-400">
          {post.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {post.excerpt}
        </p>
      </div>
    </Link>
  );
}
