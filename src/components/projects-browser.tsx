"use client";

import * as React from "react";
import type { ProjectCategory, ProjectItem } from "@/data/projects";
import { ProjectCard } from "@/components/project-card";
import { ProjectsMotion } from "@/components/motion/gsap-motion";
import { cn } from "@/lib/utils";

const categories: Array<"All" | ProjectCategory> = [
  "All",
  "Mobile App",
  "E-commerce",
  "Web App",
];

export function ProjectsBrowser({ items }: { items: ProjectItem[] }) {
  const [selectedCategory, setSelectedCategory] = React.useState<
    "All" | ProjectCategory
  >("All");

  const filtered =
    selectedCategory === "All"
      ? items
      : items.filter((item) => item.category === selectedCategory);

  return (
    <div>
      <div
        role="tablist"
        aria-label="Filter projects by category"
        className="flex flex-wrap items-center gap-2"
      >
        {categories.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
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

      <ProjectsMotion filterKey={selectedCategory} immediate>
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </ProjectsMotion>
    </div>
  );
}
