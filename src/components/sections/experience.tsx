import { ArrowUpRight, Download } from "lucide-react";
import { copy, experience, profile } from "@/data/portfolio";

export function Experience() {
  return (
    <section className="experience" id="experience" tabIndex={-1} aria-labelledby="experience-title">
      <div className="shell">
        <div className="section-rule micro"><span>Experience</span></div>
        <div className="experience-grid">
          <div className="experience-intro">
            <h2 className="display section-title" id="experience-title" data-section-reveal>{copy.experience.title[0]}<br />{copy.experience.title[1]}<span>.</span></h2>
            <p>{copy.experience.introduction}</p>
            <div className="experience-cv">
              <a className="text-link" href={profile.cvUrl} target="_blank" rel="noopener" aria-label="View CV (PDF, opens in a new tab)">View CV <ArrowUpRight size={16} aria-hidden="true" /></a>
              <a className="text-link" href={profile.cvUrl} download>Download CV (PDF) <Download size={16} aria-hidden="true" /></a>
            </div>
          </div>
          <div>
            <ol className="timeline">
              {experience.map((role) => (
                <li className={role.current ? "is-current" : undefined} key={role.company} data-role>
                  <div className="timeline__dates micro">{role.dates}{role.current && <span>Current role</span>}</div>
                  <div>
                    <h3 className="display">{role.company}</h3>
                    <p className="timeline__role">{role.title}</p>
                    <p className="timeline__context">{role.context}</p>
                    <p className="timeline__description">{role.description}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="experience-reflection">{copy.experience.reflection}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
