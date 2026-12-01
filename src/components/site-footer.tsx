import Link from "next/link";
import { Mail } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/social-icons";
import { MfLogo } from "@/components/mf-logo";
import { siteProfile } from "@/data/profile";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-background">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 text-xs text-muted-foreground sm:text-sm">
          <Link href="/" aria-label="Home">
            <MfLogo className="h-[18px]" />
          </Link>
          <span>© 2026 {siteProfile.name}. All rights reserved.</span>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={siteProfile.socials.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <GitHubIcon className="size-4" />
          </a>
          <a
            href={siteProfile.socials.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <LinkedInIcon className="size-4" />
          </a>
          <a
            href={siteProfile.socials.email}
            aria-label="Email"
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Mail className="size-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
