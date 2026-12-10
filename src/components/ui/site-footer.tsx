import { profile } from "@/data/portfolio";

export function SiteFooter() {
  const year = new Date().getUTCFullYear();
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-links">
          <h2 className="micro">Find me elsewhere</h2>
          <ul>
            {profile.socials.map((social) => (
              <li key={social.label}><a href={social.url}>{social.label}<span>{social.description}</span></a></li>
            ))}
          </ul>
        </div>
        <div className="footer-wordmark" aria-hidden="true">{profile.familyName}<span>.</span></div>
        <div className="footer-end micro">
          <span>© {year} {profile.name}. Built with intention.</span>
          <a href="#top" data-section-link>Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
