import { Suspense } from "react";
import type { Metadata } from "next";
import { BlogBrowser } from "@/components/blog-browser";
import { getAllPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Articles on software development, Laravel, React Native, Next.js, and developer workflows.",
};

async function BlogListLoader() {
  const posts = await getAllPosts({ includeDrafts: true });
  return <BlogBrowser posts={posts} />;
}

export default function BlogPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="h-10 w-64 animate-pulse rounded bg-muted" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-2xl border border-border bg-muted/40"
                />
              ))}
            </div>
          </div>
        }
      >
        <BlogListLoader />
      </Suspense>
    </main>
  );
}
