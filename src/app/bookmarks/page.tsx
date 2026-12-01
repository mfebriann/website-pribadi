import { Suspense } from "react";
import type { Metadata } from "next";
import { BookmarksBrowser } from "@/components/bookmarks-browser";
import { getAllBookmarkFolders } from "@/lib/bookmarks";

export const metadata: Metadata = {
  title: "Bookmarks",
  description:
    "Curated folders of design inspiration, developer tools, and helpful links.",
  alternates: { canonical: "/bookmarks" },
  openGraph: {
    type: "website",
    url: "/bookmarks",
    title: "Bookmarks — Muhammad Febrian",
    description:
      "Curated folders of design inspiration, developer tools, and helpful links.",
  },
};

async function BookmarksLoader() {
  const folders = await getAllBookmarkFolders();
  return <BookmarksBrowser initialFolders={folders} />;
}

export default function BookmarksPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="h-10 w-64 animate-pulse rounded bg-muted" />
            <div className="space-y-4">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="h-52 animate-pulse rounded-2xl border border-border bg-muted/40"
                />
              ))}
            </div>
          </div>
        }
      >
        <BookmarksLoader />
      </Suspense>
    </main>
  );
}
