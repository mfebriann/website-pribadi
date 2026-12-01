"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bold,
  Clock,
  Code,
  Download,
  Eye,
  FileCode2,
  Globe,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  PenLine,
  Quote,
  Save,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import {
  BLOG_CATEGORIES,
  BLOG_LANGUAGES,
  type BlogLanguage,
  type BlogPost,
  COVER_PRESETS,
  formatDisplayDate,
  getLanguageBadgeLabel,
  getReadingStats,
  slugifyTitle,
} from "@/lib/blog-utils";
import { deletePostAction, savePostAction } from "@/app/blog/actions";
import { cn } from "@/lib/utils";

interface BlogEditorProps {
  mode: "create" | "edit";
  initialPost?: BlogPost;
}

const DEFAULT_TEMPLATE = `Start with a concise introduction that explains what readers will learn and why it matters.

## Context

Share the problem you ran into or the idea you wanted to explore.

- Key point one
- Key point two
- Key point three

\`\`\`ts
// Add clean code examples directly in Markdown
export function greet(name: string) {
  return \`Hello, \${name}!\`;
}
\`\`\`

## Key Takeaways

Summarize what worked best and what you would recommend to others.`;

const emptySubscribe = () => () => {};
let cachedTodayIso: string | null = null;
function getClientTodayIso(): string {
  if (!cachedTodayIso) {
    cachedTodayIso = new Date().toISOString().slice(0, 10);
  }
  return cachedTodayIso;
}

const CUSTOM_CATEGORY_VALUE = "__custom__";

export function BlogEditor({ mode, initialPost }: BlogEditorProps) {
  const router = useRouter();
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const clientToday = React.useSyncExternalStore(
    emptySubscribe,
    getClientTodayIso,
    () => ""
  );

  const initialCategory = initialPost?.category ?? "Tech";
  const isPresetCategory = (BLOG_CATEGORIES as readonly string[]).includes(
    initialCategory
  );

  const [title, setTitle] = React.useState(initialPost?.title ?? "");
  const [slug, setSlug] = React.useState(initialPost?.slug ?? "");
  const [slugTouched, setSlugTouched] = React.useState(mode === "edit");
  const [customDate, setCustomDate] = React.useState<string | null>(
    initialPost?.date ?? null
  );
  const date = customDate ?? clientToday;

  const [categorySelect, setCategorySelect] = React.useState<string>(
    isPresetCategory ? initialCategory : CUSTOM_CATEGORY_VALUE
  );
  const [customCategory, setCustomCategory] = React.useState<string>(
    isPresetCategory ? "" : initialCategory
  );
  const effectiveCategory =
    categorySelect === CUSTOM_CATEGORY_VALUE
      ? customCategory.trim() || "Other"
      : categorySelect;

  const [language, setLanguage] = React.useState<BlogLanguage>(
    initialPost?.language ?? "en"
  );
  const [tagsInput, setTagsInput] = React.useState(
    initialPost?.tags.join(", ") ?? ""
  );
  const [coverImage, setCoverImage] = React.useState(
    initialPost?.coverImage ?? COVER_PRESETS[0].value
  );
  const [excerpt, setExcerpt] = React.useState(initialPost?.excerpt ?? "");
  const [published, setPublished] = React.useState(
    initialPost?.published ?? true
  );
  const [content, setContent] = React.useState(
    initialPost?.content ?? DEFAULT_TEMPLATE
  );

  const [viewMode, setViewMode] = React.useState<"write" | "split" | "preview">(
    "split"
  );
  const [saving, setSaving] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const readingStats = React.useMemo(() => getReadingStats(content), [content]);
  const languageBadgeLabel = getLanguageBadgeLabel(language);

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!slugTouched) {
      setSlug(slugifyTitle(value));
    }
  };

  const insertMarkdown = (
    prefix: string,
    suffix = "",
    placeholder = "text"
  ) => {
    const el = textareaRef.current;
    if (!el) {
      setContent((prev) => `${prev}\n${prefix}${placeholder}${suffix}`);
      return;
    }

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end) || placeholder;
    const updated =
      content.slice(0, start) + prefix + selected + suffix + content.slice(end);
    setContent(updated);

    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + prefix.length;
      const cursorEnd = cursorStart + selected.length;
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const handleExportMarkdown = () => {
    const safeSlug = slug || slugifyTitle(title) || "article";
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const yamlTags =
      tags.length > 0
        ? `tags:\n${tags.map((t) => `  - "${t}"`).join("\n")}\n`
        : "tags: []\n";

    const rawMarkdown = `---
title: "${title.replace(/"/g, '\\"')}"
date: "${date}"
excerpt: "${excerpt.replace(/"/g, '\\"')}"
category: "${effectiveCategory}"
language: "${language}"
${yamlTags}coverImage: "${coverImage}"
published: ${published}
---

${content.trim()}
`;

    const blob = new Blob([rawMarkdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${safeSlug}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSave = async (overridePublished?: boolean) => {
    setErrorMsg(null);
    setSaving(true);
    const targetPublished =
      typeof overridePublished === "boolean" ? overridePublished : published;

    try {
      const result = await savePostAction({
        originalSlug: mode === "edit" ? initialPost?.slug : undefined,
        slug: slug || slugifyTitle(title),
        title,
        date,
        excerpt,
        category: effectiveCategory,
        language,
        tags: tagsInput
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        coverImage,
        published: targetPublished,
        content,
      });

      if (!result.ok) {
        setErrorMsg(result.error);
        setSaving(false);
        return;
      }

      router.push(`/blog/${result.slug}`);
      router.refresh();
    } catch {
      setErrorMsg(
        "Could not save article to disk. You can export the .md file as backup."
      );
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!initialPost?.slug) return;
    setDeleting(true);
    setErrorMsg(null);

    try {
      const result = await deletePostAction(initialPost.slug);
      if (!result.ok) {
        setErrorMsg(result.error);
        setDeleting(false);
        setDeleteDialogOpen(false);
        return;
      }

      router.push("/blog");
      router.refresh();
    } catch {
      setErrorMsg("Failed to delete article.");
      setDeleting(false);
      setDeleteDialogOpen(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Top Action Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
        <div>
          <Link
            href={
              mode === "edit" && initialPost
                ? `/blog/${initialPost.slug}`
                : "/blog"
            }
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            <span>{mode === "edit" ? "Back to Article" : "Back to Blog"}</span>
          </Link>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {mode === "edit" ? "Edit Article" : "Write New Article"}
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              <Clock className="size-3.5" />
              <span>
                {readingStats.words} words · {readingStats.label}
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExportMarkdown}
            className="h-9 rounded-full px-4"
          >
            <Download className="size-3.5" />
            <span>Export .md</span>
          </Button>

          {mode === "edit" && initialPost && (
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
              <DialogTrigger
                render={
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="h-9 rounded-full px-4"
                  />
                }
              >
                <Trash2 className="size-3.5" />
                <span>Delete</span>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Delete article?</DialogTitle>
                  <DialogDescription>
                    This permanently removes{" "}
                    <span className="font-medium text-foreground">
                      {initialPost.title}
                    </span>{" "}
                    from your blog. You can export the `.md` file first if you
                    want a local backup.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDeleteDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={deleting}
                    onClick={handleDelete}
                  >
                    {deleting ? "Deleting..." : "Delete Article"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saving}
            onClick={() => handleSave(false)}
            className="h-9 rounded-full px-4"
          >
            Save Draft
          </Button>

          <Button
            type="button"
            size="sm"
            disabled={saving}
            onClick={() => handleSave(true)}
            className="h-9 rounded-full px-5"
          >
            <Save className="size-3.5" />
            <span>
              {saving
                ? "Saving..."
                : mode === "edit"
                  ? "Save & Publish"
                  : "Publish Article"}
            </span>
          </Button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          {errorMsg}
        </div>
      )}

      {/* Article Details Grid */}
      <div className="mt-6 grid grid-cols-1 gap-5 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div>
            <Label
              htmlFor="post-title"
              className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Article Title
            </Label>
            <Input
              id="post-title"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. Clean Architecture Patterns in Next.js"
              className="mt-1.5 h-10 text-base font-medium"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label
                htmlFor="post-slug"
                className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                URL Slug
              </Label>
              <Input
                id="post-slug"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                placeholder="clean-architecture-nextjs"
                className="mt-1.5 h-9 font-mono text-xs"
              />
            </div>

            <div>
              <Label
                htmlFor="post-date"
                className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Publish Date
              </Label>
              <Input
                id="post-date"
                type="date"
                value={date}
                onChange={(e) => setCustomDate(e.target.value)}
                className="mt-1.5 h-9 text-sm"
              />
            </div>
          </div>

          <div>
            <Label
              htmlFor="post-excerpt"
              className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Short Summary (Excerpt)
            </Label>
            <Textarea
              id="post-excerpt"
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="One or two sentences shown on the blog card and home page..."
              className="mt-1.5 resize-none text-sm"
            />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Category
              </Label>
              <Select
                value={categorySelect}
                onValueChange={(val) => {
                  if (val) setCategorySelect(val);
                }}
              >
                <SelectTrigger className="mt-1.5 h-9 w-full text-sm">
                  <SelectValue placeholder="Choose category">
                    {(value) =>
                      value === CUSTOM_CATEGORY_VALUE
                        ? "Custom Category"
                        : value ?? "Choose category"
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {BLOG_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                  <SelectItem value={CUSTOM_CATEGORY_VALUE}>
                    Other (Custom...)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Language
              </Label>
              <Select
                value={language}
                onValueChange={(val) => {
                  if (val) setLanguage(val as BlogLanguage);
                }}
              >
                <SelectTrigger className="mt-1.5 h-9 w-full text-sm">
                  <SelectValue placeholder="Article language">
                    {(value) =>
                      BLOG_LANGUAGES.find((item) => item.value === value)
                        ?.label ?? "EN — English"
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {BLOG_LANGUAGES.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {categorySelect === CUSTOM_CATEGORY_VALUE && (
            <div>
              <Label
                htmlFor="custom-category"
                className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Custom Category Name
              </Label>
              <Input
                id="custom-category"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="e.g. Travel, Photography, Career"
                className="mt-1.5 h-9 text-sm"
              />
            </div>
          )}

          <div>
            <Label
              htmlFor="post-tags"
              className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Tags
            </Label>
            <Input
              id="post-tags"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Next.js, Running, Productivity"
              className="mt-1.5 h-9 text-sm"
            />
          </div>

          <div>
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Cover Image Preset or URL
            </Label>
            <div className="mt-1.5 flex gap-2">
              <Select
                value={
                  COVER_PRESETS.some((p) => p.value === coverImage)
                    ? coverImage
                    : undefined
                }
                onValueChange={(val) => {
                  if (val) setCoverImage(val);
                }}
              >
                <SelectTrigger className="h-9 w-[180px] shrink-0 text-xs">
                  <SelectValue placeholder="Pick preset">
                    {(value) =>
                      COVER_PRESETS.find((preset) => preset.value === value)
                        ?.label ?? "Pick preset"
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {COVER_PRESETS.map((preset) => (
                    <SelectItem key={preset.value} value={preset.value}>
                      {preset.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="/images/blog-laravel.jpg"
                aria-label="Cover image path or URL"
                className="h-9 font-mono text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border/80 bg-muted/40 px-4 py-3">
            <div>
              <Label htmlFor="publish-switch" className="text-sm font-medium">
                Published status
              </Label>
              <p className="text-xs text-muted-foreground">
                {published
                  ? "Visible on Home and Blog pages"
                  : "Saved privately as a draft"}
              </p>
            </div>
            <Switch
              id="publish-switch"
              checked={published}
              onCheckedChange={setPublished}
            />
          </div>
        </div>
      </div>

      {/* Markdown Composer Toolbar & Mode Switcher */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/40 px-3 py-2.5 sm:px-4">
          {/* Formatting Actions */}
          <div className="flex flex-wrap items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              title="Heading 2"
              onClick={() => insertMarkdown("\n## ", "", "Section Heading")}
            >
              <Heading2 className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              title="Heading 3"
              onClick={() => insertMarkdown("\n### ", "", "Subsection")}
            >
              <Heading3 className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              title="Bold"
              onClick={() => insertMarkdown("**", "**", "bold text")}
            >
              <Bold className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              title="Italic"
              onClick={() => insertMarkdown("*", "*", "italic text")}
            >
              <Italic className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              title="Inline Code"
              onClick={() => insertMarkdown("`", "`", "code")}
            >
              <Code className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              title="Code Block"
              onClick={() =>
                insertMarkdown("\n```ts\n", "\n```\n", "// code snippet")
              }
            >
              <FileCode2 className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              title="Quote"
              onClick={() => insertMarkdown("\n> ", "", "Thoughtful quote")}
            >
              <Quote className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              title="Bullet List"
              onClick={() => insertMarkdown("\n- ", "", "List item")}
            >
              <List className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              title="Numbered List"
              onClick={() => insertMarkdown("\n1. ", "", "First step")}
            >
              <ListOrdered className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              title="Link"
              onClick={() =>
                insertMarkdown("[", "](https://example.com)", "link label")
              }
            >
              <Link2 className="size-4" />
            </Button>
          </div>

          {/* View Mode Selector */}
          <div className="inline-flex items-center rounded-lg border border-border bg-background p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("write")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                viewMode === "write"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <PenLine className="size-3.5" />
              <span>Write</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("split")}
              className={cn(
                "hidden cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors lg:inline-flex",
                viewMode === "split"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>Split</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("preview")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                viewMode === "preview"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Eye className="size-3.5" />
              <span>Preview</span>
            </button>
          </div>
        </div>

        {/* Editor / Preview Body */}
        <div
          className={cn(
            "grid min-h-[460px]",
            viewMode === "split" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
          )}
        >
          {(viewMode === "write" || viewMode === "split") && (
            <div
              className={cn(
                "flex flex-col",
                viewMode === "split" && "lg:border-r lg:border-border"
              )}
            >
              <Textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your article in Markdown..."
                aria-label="Article Markdown content"
                className="min-h-[460px] flex-1 resize-y rounded-none border-0 bg-transparent p-5 font-mono text-sm leading-7 focus-visible:ring-0"
              />
            </div>
          )}

          {(viewMode === "preview" || viewMode === "split") && (
            <div
              className={cn(
                "overflow-y-auto p-5 sm:p-8",
                viewMode === "split" && "hidden lg:block"
              )}
            >
              <div className="mb-6 border-b border-border pb-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="rounded bg-blue-50 px-2 py-0.5 font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                    {effectiveCategory}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded border border-border bg-muted/50 px-2 py-0.5 font-medium text-foreground/80">
                    <Globe className="size-3" />
                    <span>{languageBadgeLabel}</span>
                  </span>
                  <span>{formatDisplayDate(date)}</span>
                  <span>·</span>
                  <span>Estimated {readingStats.label}</span>
                </div>
                <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground">
                  {title || "Untitled Article"}
                </h2>
                {excerpt && (
                  <p className="mt-2 text-sm text-muted-foreground">{excerpt}</p>
                )}
              </div>

              <MarkdownRenderer content={content} />
            </div>
          )}
        </div>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        Articles are saved directly as Markdown files in{" "}
        <code className="rounded bg-muted px-1.5 py-0.5 font-mono">
          content/blog/
        </code>{" "}
        and published immediately across the site.
      </p>
    </div>
  );
}
