import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, CheckCircle2 } from "lucide-react";
import { GitHubIcon } from "@/components/social-icons";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProjectMockup } from "@/components/project-mockup";
import { ProjectDetailMotion } from "@/components/motion/gsap-motion";
import { getProjectBySlug, projects } from "@/data/projects";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return {
      title: "Project Not Found",
      robots: { index: false, follow: false },
    };
  }
  const canonicalPath = `/projects/${project.slug}`;
  return {
    title: project.title,
    description: project.shortDescription,
    keywords: [project.category, ...project.techStack],
    alternates: { canonical: canonicalPath },
    openGraph: {
      type: "website",
      url: canonicalPath,
      title: `${project.title} — Muhammad Febrian`,
      description: project.shortDescription,
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} — Muhammad Febrian`,
      description: project.shortDescription,
    },
  };
}

export async function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

async function ProjectDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <ProjectDetailMotion>
      <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div data-detail-header>
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            <span>Back to Projects</span>
          </Link>
        </div>

        <header className="mt-6">
          <div data-detail-header className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
              {project.category}
            </span>
            <span className="text-xs text-muted-foreground">
              {project.year} · {project.role}
            </span>
          </div>

          <h1
            data-detail-header
            className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
          >
            {project.title}
          </h1>

          <p
            data-detail-header
            className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            {project.fullDescription}
          </p>

          {(project.liveUrl || project.repoUrl) && (
            <div data-detail-header className="mt-6 flex flex-wrap gap-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "h-10 rounded-full px-5 text-sm"
                  )}
                >
                  <ExternalLink className="size-4" />
                  <span>Visit Project</span>
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-10 rounded-full px-5 text-sm"
                  )}
                >
                  <GitHubIcon className="size-4" />
                  <span>Source Repository</span>
                </a>
              )}
            </div>
          )}
        </header>

        <div
          data-detail-showcase
          className="mt-10 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border shadow-xs"
        >
          <ProjectMockup type={project.mockupType} size="detail" />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2">
          <div
            data-detail-section
            className="rounded-2xl border border-border bg-card p-6"
          >
            <h2 className="text-base font-bold text-foreground">The Problem</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              {project.problem}
            </p>
          </div>

          <div
            data-detail-section
            className="rounded-2xl border border-border bg-card p-6"
          >
            <h2 className="text-base font-bold text-foreground">
              The Approach
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              {project.solution}
            </p>
          </div>
        </div>

        <div
          data-detail-section
          className="mt-8 rounded-2xl border border-border bg-card p-6 sm:p-8"
        >
          <h2 className="text-lg font-bold text-foreground">Key Highlights</h2>
          <ul className="mt-4 space-y-3">
            {project.highlights.map((highlight) => (
              <li
                key={highlight}
                data-detail-highlight
                className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground"
              >
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-blue-600 dark:text-blue-400" />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 border-t border-border pt-6">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Tech Stack
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <Badge
                  key={tech}
                  variant="secondary"
                  className="rounded-md px-2.5 py-1 text-xs font-medium"
                >
                  {tech}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </article>
    </ProjectDetailMotion>
  );
}

export default function ProjectDetailPage(props: PageProps<"/projects/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-16 text-sm text-muted-foreground">
          Loading project...
        </div>
      }
    >
      <ProjectDetailContent params={props.params} />
    </Suspense>
  );
}
