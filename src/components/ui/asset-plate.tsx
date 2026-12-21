import Image from "next/image";
import type { CSSProperties } from "react";
import { assets } from "@/data/assets";
import { profile } from "@/data/portfolio";
import type { Project } from "@/data/projects";

export function PortraitPlate({ variant, id }: { id: boolean; variant: "hero" | "about" }) {
  const asset = variant === "hero" ? assets.portrait : assets.about ?? assets.portrait;
  return (
    <figure className={`portrait-plate portrait-plate--${variant}${asset ? " has-image" : ""}`} data-portrait={variant}>
      <div className="portrait-plate__image">
        {asset && (
          <Image src={asset.src} alt={id ? "Potret Muhammad Febrian" : asset.alt} fill preload={variant === "hero"} sizes="(max-width: 767px) 94vw, (max-width: 1050px) 45vw, 560px"
            style={{ objectPosition: asset.position }} />
        )}
        {!asset && <span className="portrait-plate__frame" aria-hidden="true"><i /><i /><i /><i /></span>}
      </div>
      {!asset && <figcaption className="plate-caption"><span aria-hidden="true" />{id ? "Potret belum tersedia" : "Portrait placeholder"}</figcaption>}
      {variant === "about" && asset && <figcaption className="plate-caption">{profile.name} · Jakarta</figcaption>}
    </figure>
  );
}

export function ProjectPlate({ project, index, preview, id }: { id: boolean; project: Project; index?: number; preview?: boolean }) {
  const asset = assets.projects[project.slug];
  const portrait = asset?.layout === "portrait";
  const mediaStyle = portrait && typeof asset.src !== "string"
    ? { "--portrait-ratio": asset.src.width / asset.src.height } as CSSProperties
    : undefined;
  const tone = project.slug === "david-wijaya" ? "linen" : project.slug === "xrun-mobile" ? "moss" : "charcoal";
  const sizes = portrait ? "(max-width: 767px) 270px, 320px"
    : preview ? "(min-width: 1080px) 23vw, 1px" : "(max-width: 767px) calc(100vw - 40px), (min-width: 1620px) 1440px, 90vw";
  return (
    <figure className={`project-plate project-plate--${tone} ${asset ? "has-image" : ""} ${portrait ? "project-plate--portrait" : ""}`}>
      {asset ? (
        <>
          <div className="project-plate__media" style={mediaStyle}>
            <Image src={asset.src} alt={id ? "Tampilan " + project.title : asset.alt} fill sizes={sizes}
              placeholder={typeof asset.src === "object" && asset.src.blurDataURL ? "blur" : "empty"}
              style={{ objectPosition: asset.position }} />
          </div>
          {asset.caption && <figcaption className="project-plate__caption">{id ? (project.slug === "xrun-mobile" ? "Halaman masuk XRUN Mobile" : "Profil " + project.title + " di Telegram") : asset.caption}</figcaption>}
        </>
      ) : (
        <>
          <div className="project-plate__frame" aria-hidden="true">
            <span className="project-plate__name">{project.title}<b>.</b></span>
          </div>
          <figcaption className="project-plate__caption">
            <span>{id ? "Gambar proyek belum tersedia" : "Project image placeholder"}</span>
            {index !== undefined && <span aria-hidden="true">{String(index + 1).padStart(2, "0")} / 03</span>}
          </figcaption>
        </>
      )}
    </figure>
  );
}
