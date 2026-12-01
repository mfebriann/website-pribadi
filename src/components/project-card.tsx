import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ProjectItem } from "@/data/projects";
import { ProjectMockup } from "@/components/project-mockup";

export function ProjectCard({ project }: { project: ProjectItem }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      data-project-card
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm dark:hover:border-slate-700"
    >
      <div className="aspect-[16/10] w-full overflow-hidden border-b border-border/60">
        <ProjectMockup type={project.mockupType} />
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div>
          <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
            {project.category}
          </span>
        </div>

        <h3 className="mt-3 text-lg font-bold tracking-tight text-foreground">
          {project.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">
          {project.shortDescription}
        </p>

        <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 transition-all group-hover:gap-2 dark:text-blue-400">
          <span>Learn More</span>
          <ArrowRight className="size-3.5" />
        </div>
      </div>
    </Link>
  );
}
