import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectPlate } from "@/components/ui/asset-plate";
import { Mark } from "@/components/ui/mark";
import { profile } from "@/data/portfolio";
import { projectPath, projects, projectsPath } from "@/data/projects";
import { getSiteOrigin } from "@/lib/site";

type PageProps = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();
  const origin = getSiteOrigin();
  const url = origin ? new URL(projectPath(slug), origin) : undefined;
  return {
    title: project.title,
    description: project.overview,
    alternates: url ? { canonical: url } : undefined,
    openGraph: { type: "article", title: `${project.title} | ${profile.name}`, description: project.overview, url },
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const index = projects.findIndex((item) => item.slug === slug);
  const project = projects[index];
  if (!project) notFound();
  const next = projects[(index + 1) % projects.length];

  return (
    <main id="main-content" className="case-study" tabIndex={-1}>
      <article className="shell">
        <div className="case-heading">
          <Link className="case-back text-link" href={projectsPath}><Mark name="back" /> All projects</Link>
          <p className="micro case-category">{project.category}</p>
          <h1 className="display">{project.title}<span>.</span></h1>
          <p className="case-overview">{project.overview}</p>
        </div>
        <ProjectPlate project={project} />
        <div className="case-content">
          <div className="case-copy">
            {project.context && <section><h2 className="display">Context</h2><p>{project.context}</p></section>}
            <section><h2 className="display">My contribution</h2><p>{project.contribution}</p></section>
            {project.highlights && (
              <section>
                <h2 className="display">What it includes</h2>
                <ul>{project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
              </section>
            )}
          </div>
          <aside className="case-sidebar" aria-label="Project details">
            <h2 className="micro">Technology</h2>
            <ul>{project.stack.map((tool) => <li key={tool}>{tool}</li>)}</ul>
            {project.publicLink && (
              <>
                <a className="button button--dark" href={project.publicLink.href}>{project.publicLink.label}</a>
                {project.publicLink.note && <p>{project.publicLink.note}</p>}
              </>
            )}
          </aside>
        </div>
        <Link className="case-next" href={projectPath(next.slug)}>
          <span className="micro">Next project</span>
          <span className="display">{next.title}</span>
          <Mark name="diagonal" />
        </Link>
      </article>
    </main>
  );
}
