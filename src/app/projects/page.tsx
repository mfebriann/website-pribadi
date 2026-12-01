import type { Metadata } from "next";
import { ProjectsBrowser } from "@/components/projects-browser";
import { ScrollRevealSection } from "@/components/motion/gsap-motion";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Selected web, mobile, and business software projects built by Muhammad Febrian.",
  alternates: { canonical: "/projects" },
  openGraph: {
    type: "website",
    url: "/projects",
    title: "Projects — Muhammad Febrian",
    description:
      "Selected web, mobile, and business software projects built by Muhammad Febrian.",
  },
};

export default function ProjectsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <ScrollRevealSection immediate>
        <header className="max-w-2xl">
          <p
            data-reveal-heading
            className="text-xs font-semibold uppercase tracking-[0.08em] text-blue-600 dark:text-blue-400"
          >
            MY PROJECTS
          </p>
          <h1
            data-reveal-heading
            className="mt-1.5 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
          >
            Selected Work & Products
          </h1>
          <p
            data-reveal-item
            className="mt-3 text-[15px] leading-relaxed text-muted-foreground sm:text-base"
          >
            A curated collection of mobile apps, e-commerce platforms, and
            operational web tools built to solve everyday problems cleanly.
          </p>
        </header>
      </ScrollRevealSection>

      <div className="mt-8">
        <ProjectsBrowser items={projects} />
      </div>
    </main>
  );
}
