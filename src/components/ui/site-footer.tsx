import { profile } from "@/data/portfolio";

export function SiteFooter({ id }: { id: boolean }) {
  const descriptions = ["Riwayat profesional", "Kode dan repositori", "Proyek pengembangan"];
  const year = new Date().getUTCFullYear();
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-links">
          <h2 className="micro">{id ? "Temukan saya di" : "Find me elsewhere"}</h2>
          <ul>
            {profile.socials.map((social, index) => (
              <li key={social.label}><a href={social.url}>{social.label}<span>{id ? descriptions[index] : social.description}</span></a></li>
            ))}
          </ul>
        </div>
        <div className="footer-wordmark" aria-hidden="true">{profile.familyName}<span>.</span></div>
        <div className="footer-end micro">
          <span>© {year} {profile.name}. {id ? "Dibuat dengan sepenuh hati." : "Built with intention."}</span>
          <a href="#top" data-section-link>{id ? "Kembali ke atas" : "Back to top"} ↑</a>
        </div>
      </div>
    </footer>
  );
}
