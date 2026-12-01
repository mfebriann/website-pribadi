import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FolderIcon } from "@/components/folder-icon";
import type { BookmarkFolder } from "@/lib/bookmarks-utils";

interface BookmarkFolderCardProps {
  folder: BookmarkFolder;
  actions?: React.ReactNode;
}

export function BookmarkFolderCard({
  folder,
  actions,
}: BookmarkFolderCardProps) {
  return (
    <div
      data-reveal-item
      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm dark:hover:border-slate-700"
    >
      <Link
        href={`/bookmarks/${folder.id}`}
        className="flex flex-1 flex-col p-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-100/80 dark:bg-blue-950/60 dark:text-blue-400 dark:group-hover:bg-blue-950">
            <FolderIcon icon={folder.icon} className="size-5" />
          </div>

          <span className="rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            {folder.links.length}{" "}
            {folder.links.length === 1 ? "link" : "links"}
          </span>
        </div>

        <h3 className="mt-4 text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">
          {folder.name}
        </h3>

        <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">
          {folder.description || `Open to browse curated ${folder.name} links.`}
        </p>

        {!actions && (
          <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 transition-all group-hover:gap-2 dark:text-blue-400">
            <span>Open folder</span>
            <ArrowRight className="size-3.5" />
          </div>
        )}
      </Link>

      {actions && (
        <div className="flex items-center justify-between border-t border-border/60 bg-slate-50/40 px-6 py-3 dark:bg-slate-900/20">
          <Link
            href={`/bookmarks/${folder.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            <span>Open folder</span>
            <ArrowRight className="size-3.5" />
          </Link>
          <div className="flex items-center gap-1">{actions}</div>
        </div>
      )}
    </div>
  );
}
