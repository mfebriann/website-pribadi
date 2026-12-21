import { copyId, toolkitId } from "@/data/indonesian";
import { copy as english, profile, toolkit as toolkitEn } from "@/data/portfolio";
import { contactMessages } from "@/lib/contact-schema";
import { getContactConfig } from "@/lib/contact-server";
import { ContactForm } from "./contact-form";
import { Mark } from "@/components/ui/mark";

export function Collaboration({ id }: { id: boolean }) {
  const copy = id ? copyId : english;
  const toolkit = id ? toolkitId : toolkitEn;
  return (
    <>
      <section className="toolkit" id="toolkit" tabIndex={-1} aria-labelledby="toolkit-title">
        <div className="shell">
          <div className="section-rule micro"><span>{id ? "Teknologi" : "Engineering toolkit"}</span></div>
          <div className="toolkit-grid">
            <div>
              <h2 className="display section-title" id="toolkit-title" data-section-reveal>{copy.toolkit.title[0]}<br />{copy.toolkit.title[1]}<br />{copy.toolkit.title[2]}<span>.</span></h2>
              <p>{copy.toolkit.introduction}</p>
            </div>
            <div className="toolkit-list">
              {toolkit.map((category, index) => (
                <details key={category.title} open={index === 0}>
                  <summary><span className="display">{category.title}</span><Mark name="plus" /></summary>
                  <div className="toolkit-detail">
                    <p>{category.introduction}</p>
                    <ul>{category.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="contact" id="contact" tabIndex={-1} aria-labelledby="contact-title">
        <div className="shell">
          <div className="section-rule micro"><span>{id ? "Kolaborasi" : "Collaboration"}</span></div>
          <div className="contact-grid">
            <div>
              <h2 className="display section-title" id="contact-title" data-section-reveal>{copy.contact.title[0]}<br />{copy.contact.title[1]}<span>.</span></h2>
              <p className="contact-lead">{copy.contact.introduction}</p>
            </div>
            <div className="contact-main">
              <h3 className="display">{copy.contact.formTitle}</h3>
              <p>{copy.contact.formIntroduction}</p>
              {!getContactConfig() && (
                <p className="contact-unavailable">
                  {id ? "Formulir sedang tidak tersedia. Hubungi saya lewat " : contactMessages.unavailable.split("LinkedIn")[0]}<a href={profile.socials[0].url}>LinkedIn</a>.
                </p>
              )}
              <ContactForm indonesia={id} />
              <p className="privacy-note">{copy.contact.privacy}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
