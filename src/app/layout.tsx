import { siteLanguage } from "@/lib/site-language";
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "@fontsource-variable/space-grotesk/wght.css";
import "@/styles/globals.css";
import { SiteHeader } from "@/components/ui/site-header";
import { SiteFooter } from "@/components/ui/site-footer";
import { AskFebrian } from "@/components/ui/ask-febrian";
import { profile, seo } from "@/data/portfolio";
import { getSiteOrigin } from "@/lib/site";

const origin = getSiteOrigin();

export const metadata: Metadata = {
  metadataBase: origin ?? new URL("http://localhost:3000"),
  title: { default: seo.title, template: `%s | ${profile.name}` },
  description: seo.description,
  robots: { index: Boolean(origin), follow: Boolean(origin) },
  twitter: { card: "summary_large_image" },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const language = await siteLanguage();
  return (
    <html lang={language} className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body id="top" tabIndex={-1}>
        <a className="skip-link" href="#main-content">{language === "id" ? "Langsung ke konten" : "Skip to content"}</a>
        <SiteHeader language={language} />
        {children}
        <SiteFooter id={language === "id"} />
        <AskFebrian language={language} />
      </body>
    </html>
  );
}
