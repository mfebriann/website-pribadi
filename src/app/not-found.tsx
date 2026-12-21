import { siteLanguage } from "@/lib/site-language";
import Link from "next/link";

export default async function NotFound() {
  const id = await siteLanguage() === "id";
  return (
    <main className="case-study" id="main-content" tabIndex={-1}>
      <div className="shell case-heading not-found">
        <p className="micro">404</p>
        <h1 className="display">{id ? "Halaman tidak tersedia" : "Page unavailable"}<span>.</span></h1>
        <Link className="button button--dark" href="/#work">{id ? "Jelajahi karya pilihan" : "Explore selected work"}</Link>
      </div>
    </main>
  );
}
