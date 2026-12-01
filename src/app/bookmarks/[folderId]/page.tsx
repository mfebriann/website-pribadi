import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookmarkFolderDetail } from "@/components/bookmark-folder-detail";
import { getAllBookmarkFolders, getBookmarkFolderById } from "@/lib/bookmarks";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ folderId: string }>;
}): Promise<Metadata> {
  const { folderId } = await params;
  const folder = await getBookmarkFolderById(folderId);
  if (!folder) {
    return {
      title: "Folder Not Found",
      robots: { index: false, follow: false },
    };
  }
  const canonicalPath = `/bookmarks/${folder.id}`;
  const description =
    folder.description || `Curated links inside the ${folder.name} folder.`;
  return {
    title: `${folder.name} Bookmarks`,
    description,
    alternates: { canonical: canonicalPath },
    openGraph: {
      type: "website",
      url: canonicalPath,
      title: `${folder.name} Bookmarks — Muhammad Febrian`,
      description,
    },
  };
}

export async function generateStaticParams() {
  const folders = await getAllBookmarkFolders();
  return folders.map((folder) => ({ folderId: folder.id }));
}

async function BookmarkFolderLoader({
  params,
}: {
  params: Promise<{ folderId: string }>;
}) {
  const { folderId } = await params;
  const [folder, allFolders] = await Promise.all([
    getBookmarkFolderById(folderId),
    getAllBookmarkFolders(),
  ]);

  if (!folder) {
    notFound();
  }

  return (
    <BookmarkFolderDetail initialFolder={folder} allFolders={allFolders} />
  );
}

export default function BookmarkFolderPage(
  props: PageProps<"/bookmarks/[folderId]">
) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="h-8 w-40 animate-pulse rounded bg-muted" />
            <div className="h-28 animate-pulse rounded-2xl border border-border bg-muted/40" />
            <div className="h-64 animate-pulse rounded-2xl border border-border bg-muted/40" />
          </div>
        }
      >
        <BookmarkFolderLoader params={props.params} />
      </Suspense>
    </main>
  );
}
