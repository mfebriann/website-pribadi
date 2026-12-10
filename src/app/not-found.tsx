import Link from "next/link";

export default function NotFound() {
  return (
    <main className="case-study" id="main-content" tabIndex={-1}>
      <div className="shell case-heading not-found">
        <p className="micro">404</p>
        <h1 className="display">Page unavailable<span>.</span></h1>
        <Link className="button button--dark" href="/#work">Explore selected work</Link>
      </div>
    </main>
  );
}
