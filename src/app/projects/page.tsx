import type { Metadata } from "next";
import Link from "next/link";
import { Mark } from "@/components/ui/mark";
import { archiveProjects, homepageProjects, projectPath, projectsPath } from "@/data/projects";
import { getSiteOrigin } from "@/lib/site";

const description = "Explore my project case studies across web, mobile, and Telegram automation.";
const origin = getSiteOrigin();
const groups = [
  { id: "selected-projects", title: "Selected work", projects: homepageProjects },
  { id: "more-projects", title: "More projects", projects: archiveProjects },
];

export const metadata: Metadata = {
  title: "Projects",
  description,
  alternates: origin ? { canonical: new URL(projectsPath, origin) } : undefined,
};

export default function ProjectsPage() {
  return (
    <main id="main-content" className="case-study project-catalog" tabIndex={-1}>
      <div className="shell">
        <div className="case-heading">
          <Link className="case-back text-link" href="/#work"><Mark name="back" /> Back to selected work</Link>
          <h1 className="display">Projects<span>.</span></h1>
          <p className="case-overview">{description}</p>
        </div>
        {groups.map((group) => (
          <section key={group.id} className="catalog-group" aria-labelledby={group.id}>
            <h2 className="display" id={group.id}>{group.title}</h2>
            <ul className="catalog-rows">
              {group.projects.map((project) => (
                <li key={project.slug}>
                  <Link className="catalog-row" href={projectPath(project.slug)}>
                    <h3 className="display">{project.title}</h3>
                    <span className="catalog-row__category">{project.category}</span>
                    <Mark name="diagonal" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
