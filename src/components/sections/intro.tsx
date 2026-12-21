import { copyId, profileId } from "@/data/indonesian";
import { copy as english, profile as profileEn } from "@/data/portfolio";
import { PortraitPlate } from "@/components/ui/asset-plate";
import { Mark } from "@/components/ui/mark";

export function Intro({ id }: { id: boolean }) {
  const copy = id ? copyId : english;
  const profile = id ? profileId : profileEn;
  return (
    <>
      <section className="hero" aria-labelledby="hero-title" data-hero>
        <div className="shell hero-shell">
          <div className="hero-grid">
            <PortraitPlate id={id} variant="hero" />
            <div className="hero-meta micro" data-hero-copy>
              <span className="signal" aria-hidden="true" />
              <span>{profile.role}</span><span className="hero-meta__divider" /><span>{profile.location}</span>
            </div>
            <h1 className="hero-title" id="hero-title">
              <span className="hero-title__mask"><span data-hero-name>{profile.givenName}</span></span>{" "}
              <span className="hero-title__mask"><span data-hero-name>{profile.familyName}<b>.</b></span></span>
            </h1>
            <div className="hero-intro" data-hero-copy>
              <p className="hero-headline">{profile.headline}</p>
              <p>{profile.introduction}</p>
              <div className="hero-actions">
                <a className="button button--lime" href="#work" data-section-link>{id ? "Lihat Karya" : "Explore My Work"}</a>
                <a className="text-link" href="#contact" data-section-link>{id ? "Mari Berkolaborasi" : "Let’s Collaborate"}</a>
              </div>
            </div>
          </div>
          <div className="hero-rail" data-hero-copy>
            <a className="micro" href="#about" data-section-link><Mark name="down" /> {id ? "Gulir ke bawah" : "Scroll to explore"}</a>
            <span className="micro hero-rail__summary">{id ? "Platform web" : "Web platforms"} <span>/</span> {id ? "Aplikasi mobile" : "Mobile apps"} <span>/</span> {id ? "Produk digital" : "Digital products"}</span>
          </div>
        </div>
      </section>
      <section className="about" id="about" tabIndex={-1} aria-labelledby="about-title">
        <div className="shell about-shell">
          <div className="section-rule micro"><h2 id="about-title">{copy.about.title}</h2></div>
          <p className="about-statement display" data-about-statement>
            {copy.about.statement.map((line, index) => (
              <span key={line} data-about-line>{line.slice(0, -1)}<b className={index === 2 ? "punctuation" : undefined}>.</b></span>
            ))}
          </p>
          <div className="about-grid">
            <PortraitPlate id={id} variant="about" />
            <div className="biography">
              {profile.biography.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
