import { siteLanguage } from "@/lib/site-language";
import type { Metadata } from "next";
import { HomeMotion } from "@/components/animations/home-motion";
import { Intro } from "@/components/sections/intro";
import { Work } from "@/components/sections/work";
import { Experience } from "@/components/sections/experience";
import { Collaboration } from "@/components/sections/collaboration";
import { profile, seo } from "@/data/portfolio";
import { getSiteOrigin } from "@/lib/site";

const origin = getSiteOrigin();
export const metadata: Metadata = {
  alternates: origin ? { canonical: new URL("/", origin) } : undefined,
  openGraph: {
    type: "website", title: seo.ogTitle, description: seo.ogDescription, siteName: profile.name,
    url: origin,
  },
  twitter: { card: "summary_large_image", title: seo.ogTitle, description: seo.ogDescription },
};

export default async function HomePage() {
  const language = await siteLanguage();
  const id = language === "id";
  return (
    <main key={language} id="main-content" tabIndex={-1}>
      <Intro id={id} />
      <Work id={id} />
      <Experience id={id} />
      <Collaboration id={id} />
      <HomeMotion />
    </main>
  );
}
