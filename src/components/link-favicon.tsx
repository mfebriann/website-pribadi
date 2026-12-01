"use client";

import * as React from "react";
import { Globe } from "lucide-react";
import { getFaviconUrl } from "@/lib/bookmarks-utils";
import { cn } from "@/lib/utils";

interface LinkFaviconProps {
  url: string;
  title: string;
  className?: string;
}

export function LinkFavicon({ url, title, className }: LinkFaviconProps) {
  const faviconUrl = getFaviconUrl(url);
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);
  const showFallback = !faviconUrl || failedSrc === faviconUrl;
  const initial = title.trim().charAt(0).toUpperCase();

  return (
    <div
      className={cn(
        "flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/80 bg-white shadow-2xs sm:size-10 dark:bg-slate-950",
        className
      )}
    >
      {!showFallback && faviconUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={faviconUrl}
          alt=""
          width={22}
          height={22}
          loading="lazy"
          onError={() => setFailedSrc(faviconUrl)}
          className="size-5 rounded-sm object-contain sm:size-[22px]"
        />
      ) : initial ? (
        <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
          {initial}
        </span>
      ) : (
        <Globe className="size-4 text-muted-foreground" />
      )}
    </div>
  );
}
