"use client";

import * as React from "react";
import Link from "next/link";
import { PenSquare, Search } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { BlogCard } from "@/components/blog-card";
import { ScrollRevealSection } from "@/components/motion/gsap-motion";
import type { BlogPostMeta } from "@/lib/blog-utils";
import { cn } from "@/lib/utils";

type LanguageFilter = "all" | "en" | "id";

export function BlogBrowser({ posts }: { posts: BlogPostMeta[] }) {
  const [query, setQuery] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState("All");
  const [languageFilter, setLanguageFilter] =
    React.useState<LanguageFilter>("all");
  const [showDrafts, setShowDrafts] = React.useState(true);

  const hasDrafts = posts.some((post) => !post.published);

  const categories = React.useMemo(() => {
    const unique = Array.from(new Set(posts.map((post) => post.category)));
    return ["All", ...unique];
  }, [posts]);

  const filteredPosts = React.useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (!showDrafts && !post.published) return false;
      if (selectedCategory !== "All" && post.category !== selectedCategory) {
        return false;
      }
      if (languageFilter !== "all" && post.language !== languageFilter) {
        return false;
      }
      if (!normalizedQuery) return true;
      return (
        post.title.toLowerCase().includes(normalizedQuery) ||
        post.excerpt.toLowerCase().includes(normalizedQuery) ||
        post.category.toLowerCase().includes(normalizedQuery) ||
        post.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [posts, query, selectedCategory, languageFilter, showDrafts]);

  return (
    <ScrollRevealSection immediate>
      <div>
        {/* Header + Write Action */}
        <div
          data-reveal-heading
          className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"
        >
        <header className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-blue-600 dark:text-blue-400">
            BLOG
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Articles & Writing
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Notes on tech, sports, everyday products, and personal reflections
            in English and Indonesian.
          </p>
        </header>

        <Link
          href="/blog/write"
          className={cn(
            buttonVariants({ variant: "default", size: "lg" }),
            "h-11 shrink-0 self-start rounded-full px-5 text-sm font-medium sm:self-auto"
          )}
        >
          <PenSquare className="size-4" />
          <span>Write Article</span>
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-8 flex flex-col gap-4 border-y border-border/70 py-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    "cursor-pointer rounded-full border px-3.5 py-1 text-xs font-medium transition-colors sm:text-sm",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:border-slate-300 hover:text-foreground dark:hover:border-slate-700"
                  )}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Search & Drafts */}
          <div className="flex flex-wrap items-center gap-4">
            {hasDrafts && (
              <div className="flex items-center gap-2">
                <Switch
                  id="show-drafts"
                  checked={showDrafts}
                  onCheckedChange={setShowDrafts}
                />
                <Label
                  htmlFor="show-drafts"
                  className="cursor-pointer text-xs text-muted-foreground"
                >
                  Include drafts
                </Label>
              </div>
            )}

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles..."
                aria-label="Search articles"
                className="h-9 rounded-full pl-9 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Language Filter Row */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-muted-foreground">Language:</span>
          {[
            { value: "all", label: "All" },
            { value: "en", label: "EN" },
            { value: "id", label: "ID" },
          ].map((item) => {
            const active = languageFilter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setLanguageFilter(item.value as LanguageFilter)}
                className={cn(
                  "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-blue-600/40 bg-blue-50 text-blue-700 dark:border-blue-400/40 dark:bg-blue-950/60 dark:text-blue-300"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Grid */}
      {filteredPosts.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-border p-12 text-center">
          <p className="text-sm font-medium text-foreground">
            No matching articles found.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try clearing your filter or write a brand-new article.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("All");
                setLanguageFilter("all");
              }}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "rounded-full px-4"
              )}
            >
              Reset Filters
            </button>
            <Link
              href="/blog/write"
              className={cn(
                buttonVariants({ variant: "default", size: "sm" }),
                "rounded-full px-4"
              )}
            >
              Write Article
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post, index) => (
            <BlogCard
              key={post.slug}
              post={post}
              showDraftBadge
              priority={index < 3}
            />
          ))}
        </div>
      )}
      </div>
    </ScrollRevealSection>
  );
}
