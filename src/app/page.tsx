import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Coffee,
  GraduationCap,
  SquareArrowOutUpRight,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ProjectCard } from "@/components/project-card";
import { BlogCard } from "@/components/blog-card";
import { BookmarkFolderCard } from "@/components/bookmark-folder-card";
import {
  HeroMotion,
  ProjectsMotion,
  ScrollRevealSection,
} from "@/components/motion/gsap-motion";
import { siteProfile } from "@/data/profile";
import { getFeaturedProjects } from "@/data/projects";
import { getLatestPublishedPosts } from "@/lib/blog";
import { getFeaturedBookmarkFolders } from "@/lib/bookmarks";
import { getSiteUrl, toAbsoluteUrl } from "@/lib/site-url";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

const highlightIconMap = {
  code: Code2,
  graduation: GraduationCap,
  coffee: Coffee,
} as const;

async function LatestArticlesGrid() {
  const posts = await getLatestPublishedPosts(3);

  if (posts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
        No articles published yet.{" "}
        <Link
          href="/blog/write"
          className="font-medium text-blue-600 hover:underline dark:text-blue-400"
        >
          Write your first post →
        </Link>
      </div>
    );
  }

  return (
    <ScrollRevealSection>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <BlogCard key={post.slug} post={post} />
        ))}
      </div>
    </ScrollRevealSection>
  );
}

function ArticlesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-border bg-card"
        >
          <div className="aspect-[16/9] animate-pulse bg-muted" />
          <div className="space-y-3 p-6">
            <div className="h-3 w-24 animate-pulse rounded bg-muted" />
            <div className="h-5 w-4/5 animate-pulse rounded bg-muted" />
            <div className="h-4 w-full animate-pulse rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

async function FeaturedBookmarksGrid() {
  const folders = await getFeaturedBookmarkFolders(3);

  if (folders.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
        No bookmark folders created yet.{" "}
        <Link
          href="/bookmarks"
          className="font-medium text-blue-600 hover:underline dark:text-blue-400"
        >
          Create your first folder →
        </Link>
      </div>
    );
  }

  return (
    <ScrollRevealSection>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {folders.map((folder) => (
          <BookmarkFolderCard key={folder.id} folder={folder} />
        ))}
      </div>
    </ScrollRevealSection>
  );
}

function BookmarksSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((idx) => (
        <div
          key={idx}
          className="h-40 animate-pulse rounded-2xl border border-border bg-card"
        />
      ))}
    </div>
  );
}

export default function HomePage() {
  const featuredProjects = getFeaturedProjects();
  const siteUrl = getSiteUrl();
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteProfile.name,
    jobTitle: siteProfile.role,
    description: siteProfile.heroDescription,
    url: siteUrl,
    image: toAbsoluteUrl("/images/hero-desk.jpg"),
    sameAs: [siteProfile.socials.github, siteProfile.socials.linkedin],
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {/* Hero Section */}
      <HeroMotion>
        <section className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-20 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div
                data-hero-item
                className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
              >
                <span className="size-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                <span>{siteProfile.badgeText}</span>
              </div>

              <h1
                data-hero-item
                className="mt-5 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[52px] lg:leading-[1.1]"
              >
                {siteProfile.name}
              </h1>

              <p
                data-hero-item
                className="mt-3 text-lg font-semibold text-foreground/90 sm:text-xl"
              >
                {siteProfile.role}
              </p>

              <p
                data-hero-item
                className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground sm:text-base"
              >
                {siteProfile.heroDescription}
              </p>

              <div
                data-hero-item
                className="mt-7 flex flex-wrap items-center gap-3.5"
              >
                <Link
                  href="/projects"
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "h-11 rounded-full px-6 text-sm font-medium shadow-xs"
                  )}
                >
                  <SquareArrowOutUpRight className="size-4" />
                  <span>View My Projects</span>
                </Link>

                <Link
                  href="/blog"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-11 rounded-full px-6 text-sm font-medium"
                  )}
                >
                  <BookOpen className="size-4" />
                  <span>Read My Blog</span>
                </Link>
              </div>
            </div>

            <div className="relative lg:col-span-5">
              <div
                data-hero-orb-top
                aria-hidden="true"
                className="pointer-events-none absolute -top-6 -right-4 size-40 rounded-full bg-blue-50/90 sm:-right-6 sm:size-48 dark:bg-blue-950/30"
              />
              <div
                data-hero-orb-bottom
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-6 -left-4 size-28 rounded-full bg-slate-100/90 sm:-left-6 sm:size-36 dark:bg-slate-800/40"
              />
              <div
                data-hero-media
                className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border/70 bg-muted shadow-sm"
              >
                <Image
                  src="/images/hero-desk.jpg"
                  alt="Minimalist developer workspace with laptop, coffee mug, and small plant"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 460px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>
      </HeroMotion>

      {/* Featured Projects Section */}
      <ProjectsMotion>
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div
            data-reveal-heading
            className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-blue-600 dark:text-blue-400">
                MY PROJECTS
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Featured Projects
              </h2>
            </div>

            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            >
              <span>View All Projects</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </section>
      </ProjectsMotion>

      {/* About Me Summary Section */}
      <ScrollRevealSection>
        <section className="border-y border-border/40 bg-slate-50/50 dark:bg-slate-900/25">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-6">
                <p
                  data-reveal-heading
                  className="text-xs font-semibold uppercase tracking-[0.08em] text-blue-600 dark:text-blue-400"
                >
                  {siteProfile.aboutEyebrow}
                </p>
                <h2
                  data-reveal-heading
                  className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
                >
                  {siteProfile.aboutHeading}
                </h2>

                <div
                  data-reveal-item
                  className="mt-4 space-y-4 text-[15px] leading-relaxed text-muted-foreground sm:text-base"
                >
                  {siteProfile.aboutSummaryParagraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>

                <div data-reveal-item className="mt-7">
                  <Link
                    href="/about"
                    className={cn(
                      buttonVariants({ variant: "default", size: "lg" }),
                      "h-11 rounded-full px-6 text-sm font-medium shadow-xs"
                    )}
                  >
                    <span>Learn More About Me</span>
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>

              <div className="space-y-6 lg:col-span-6">
                {siteProfile.highlights.map((item) => {
                  const Icon = highlightIconMap[item.icon];
                  return (
                    <div
                      key={item.title}
                      data-reveal-item
                      className="flex items-start gap-4"
                    >
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-background text-foreground/80">
                        <Icon className="size-5" />
                      </div>
                      <div>
                        <h3 className="text-[15px] font-semibold text-foreground">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </ScrollRevealSection>

      {/* Latest Articles Section */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <ScrollRevealSection>
          <div
            data-reveal-heading
            className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-blue-600 dark:text-blue-400">
                BLOG
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Latest Articles
              </h2>
            </div>

            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            >
              <span>View All Articles</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </ScrollRevealSection>

        <div className="mt-8">
          <Suspense fallback={<ArticlesSkeleton />}>
            <LatestArticlesGrid />
          </Suspense>
        </div>
      </section>

      {/* Bookmarks Section */}
      <section className="border-t border-border/40 bg-slate-50/50 dark:bg-slate-900/25">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <ScrollRevealSection>
            <div
              data-reveal-heading
              className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-blue-600 dark:text-blue-400">
                  BOOKMARKS
                </p>
                <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Curated Links
                </h2>
              </div>

              <Link
                href="/bookmarks"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
              >
                <span>View All Bookmarks</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </ScrollRevealSection>

          <div className="mt-8">
            <Suspense fallback={<BookmarksSkeleton />}>
              <FeaturedBookmarksGrid />
            </Suspense>
          </div>
        </div>
      </section>
    </main>
  );
}
