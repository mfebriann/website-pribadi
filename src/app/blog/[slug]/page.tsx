import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Globe, Pencil } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CoverImage } from "@/components/cover-image";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { getAllPosts, getPostBySlug } from "@/lib/blog";
import { formatDisplayDate, getLanguageBadgeLabel } from "@/lib/blog-utils";
import { getSiteUrl, toAbsoluteUrl } from "@/lib/site-url";
import { siteProfile } from "@/data/profile";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) {
    return {
      title: "Article Not Found",
      robots: { index: false, follow: false },
    };
  }

  const canonicalPath = `/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.excerpt,
    keywords: [post.category, ...post.tags],
    authors: [{ name: siteProfile.name }],
    alternates: {
      canonical: canonicalPath,
    },
    robots: post.published
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      type: "article",
      url: canonicalPath,
      title: post.title,
      description: post.excerpt,
      siteName: siteProfile.name,
      locale: post.language === "id" ? "id_ID" : "en_US",
      publishedTime: post.date,
      authors: [siteProfile.name],
      section: post.category,
      tags: post.tags,
      images: [
        {
          url: post.coverImage,
          width: 1200,
          height: 675,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [post.coverImage],
    },
  };
}

export async function generateStaticParams() {
  const posts = await getAllPosts({ includeDrafts: true });
  return posts.map((post) => ({ slug: post.slug }));
}

async function BlogPostDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const languageLabel = getLanguageBadgeLabel(post.language);
  const articleUrl = toAbsoluteUrl(`/blog/${post.slug}`);
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: toAbsoluteUrl(post.coverImage),
    datePublished: post.date,
    dateModified: post.date,
    inLanguage: post.language === "id" ? "id-ID" : "en-US",
    articleSection: post.category,
    keywords: post.tags.join(", "),
    wordCount: post.wordCount,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    author: {
      "@type": "Person",
      name: siteProfile.name,
      url: getSiteUrl(),
    },
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Blog</span>
        </Link>

        <Link
          href={`/blog/${post.slug}/edit`}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "rounded-full px-4 text-xs font-medium"
          )}
        >
          <Pencil className="size-3.5" />
          <span>Edit Article</span>
        </Link>
      </div>

      {/* Article Header */}
      <header className="mt-8">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-1 font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
            {post.category}
          </span>

          <span
            title={post.language === "en" ? "English" : "Bahasa Indonesia"}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/50 px-2.5 py-1 font-medium text-foreground/80"
          >
            <Globe className="size-3.5 text-muted-foreground" />
            <span>{languageLabel}</span>
          </span>

          {!post.published && (
            <span className="inline-flex items-center rounded-md bg-amber-50 px-2.5 py-1 font-medium text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
              Draft
            </span>
          )}
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {post.title}
        </h1>

        <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
          {post.excerpt}
        </p>

        {/* Date & Estimated Reading Duration Strip */}
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-border/70 py-3 text-xs text-muted-foreground sm:text-sm">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="size-4 shrink-0" />
            <time dateTime={post.date}>{formatDisplayDate(post.date)}</time>
          </span>

          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <Clock className="size-4 shrink-0 text-blue-600 dark:text-blue-400" />
            <span>Estimated {post.readingTime}</span>
          </span>
        </div>
      </header>

      {/* Cover Image */}
      <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border bg-muted">
        <CoverImage
          src={post.coverImage}
          alt={post.title}
          priority
          sizes="(max-width: 768px) 100vw, 768px"
        />
      </div>

      {/* Article Body */}
      <div className="mt-10">
        <MarkdownRenderer content={post.content} />
      </div>

      {/* Tags & Author Box */}
      {post.tags.length > 0 && (
        <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-border pt-6">
          {post.tags.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="rounded-md px-2.5 py-1 text-xs font-medium"
            >
              #{tag}
            </Badge>
          ))}
        </div>
      )}

      <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-border bg-slate-50/70 p-6 sm:flex-row sm:items-center dark:bg-slate-900/40">
        <div>
          <p className="text-sm font-bold text-foreground">
            Written by {siteProfile.name}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {siteProfile.role} · Based in Indonesia
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/blog"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "rounded-full px-4"
            )}
          >
            More Articles
          </Link>
          <Link
            href="/blog/write"
            className={cn(
              buttonVariants({ variant: "default", size: "sm" }),
              "rounded-full px-4"
            )}
          >
            Write New
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function BlogPostPage(props: PageProps<"/blog/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-16 text-sm text-muted-foreground">
          Loading article...
        </div>
      }
    >
      <BlogPostDetailContent params={props.params} />
    </Suspense>
  );
}
