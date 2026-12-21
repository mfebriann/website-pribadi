import { copyId, projectId } from "@/data/indonesian";
import Link from "next/link";
import { copy as english } from "@/data/portfolio";
import { additionalProjects, featuredProjects, projectPath, projectsPath } from "@/data/projects";
import { ProjectPlate } from "@/components/ui/asset-plate";
import { Mark } from "@/components/ui/mark";

export function Work({ id }: { id: boolean }) {
  const copy = id ? copyId : english;
  const featured = id ? featuredProjects.map(projectId) : featuredProjects;
  const additional = id ? additionalProjects.map(projectId) : additionalProjects;
  return (
    <section className="work" id="work" tabIndex={-1} aria-labelledby="work-title">
      <div className="shell">
        <div className="section-rule micro"><span>{id ? "Portofolio" : "Portfolio"}</span></div>
        <div className="work-intro">
          <h2 className="display section-title" id="work-title" data-section-reveal>{copy.work.title[0]}<br />{copy.work.title[1]}<span>.</span></h2>
          <p>{copy.work.introduction}</p>
        </div>
        <div data-featured-region>
          <div className="featured" data-featured>
            <div className="featured__rail">
              <h3 className="micro">{id ? "Proyek utama" : "Featured projects"}</h3>
              <div className="featured__progress" aria-hidden="true">
                <span className="micro" data-featured-count>01</span>
                <span className="featured__progress-track"><i data-featured-progress /></span>
                <span className="micro">03</span>
              </div>
            </div>
            <div className="featured__viewport" data-featured-viewport>
              <div className="featured__track" data-featured-track>
                {featured.map((project, index) => (
                  <article className="feature" key={project.slug} data-featured-slide>
                    <ProjectPlate id={id} project={project} index={index} />
                    <div className="feature__details">
                      <div className="feature__title">
                        <h4 className="display" id={`feature-${project.slug}`}>{project.title}</h4>
                        <p>{project.category}</p>
                      </div>
                      <p className="feature__stack micro">{project.stack.join(" / ")}</p>
                      <Link href={projectPath(project.slug)} className="feature-link feature__open"
                        aria-labelledby={`feature-${project.slug} feature-cta-${project.slug}`}>
                        <span id={`feature-cta-${project.slug}`}>{id ? "Studi kasus" : "Case study"}</span> <Mark name="diagonal" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="more-work">
          <div className="more-work__heading">
            <h3 className="display">{id ? "Karya lainnya" : "More selected work"}<span>.</span></h3>
            <span className="micro">05 {id ? "Proyek" : "Projects"}</span>
          </div>
          <div className="more-work__body">
            <ol className="more-work__list">
              {additional.map((project, index) => (
                <li key={project.slug}>
                  <Link href={projectPath(project.slug)} data-preview-link={index}>
                    <span className="micro more-work__number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                    <span className="more-work__name display">{project.title}</span>
                    <span className="more-work__category">{project.category}</span>
                    <Mark name="diagonal" />
                  </Link>
                </li>
              ))}
            </ol>
            <div className="work-preview" aria-hidden="true" data-preview>
              {additional.map((project) => (
                <div className="work-preview__item" key={project.slug}><ProjectPlate id={id} project={project} preview /></div>
              ))}
            </div>
          </div>
          <div className="work-catalog-link">
            <Link className="button button--dark" href={projectsPath}>{id ? "Lihat semua proyek" : "View all projects"}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
