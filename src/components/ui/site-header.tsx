"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { navigation, profile } from "@/data/portfolio";
import { projectsPath } from "@/data/projects";
import { Mark } from "./mark";

gsap.registerPlugin(useGSAP, ScrollToPlugin);

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const pendingSection = useRef<string | null>(null);
  const open = menuPath === pathname;

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    let lastPosition = Math.max(0, window.scrollY);
    let travel = 0;

    const updateHeader = () => {
      const position = Math.max(0, window.scrollY);
      const delta = position - lastPosition;
      lastPosition = position;

      if (position <= header.offsetHeight) {
        travel = 0;
        header.removeAttribute("data-scroll-hidden");
      } else if (delta !== 0) {
        travel = Math.sign(travel) === Math.sign(delta) ? travel + delta : delta;
        if (Math.abs(travel) >= 12) {
          header.toggleAttribute("data-scroll-hidden", travel > 0);
          travel = 0;
        }
      }
    };

    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateHeader);
      header.removeAttribute("data-scroll-hidden");
    };
  }, [pathname]);

  useGSAP(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let activeScroll: gsap.core.Tween | undefined;
    let frame: number | undefined;

    function scrollToSection(section: HTMLElement) {
      activeScroll?.kill();
      section.focus({ preventScroll: true });
      if (reducedMotion.matches) {
        section.scrollIntoView({ block: "start" });
        return;
      }
      activeScroll = gsap.to(window, {
        scrollTo: { y: section, offsetY: section.id === "top" ? 0 : (headerRef.current?.offsetHeight ?? 0) + 16, autoKill: true },
        duration: 0.95,
        ease: "power3.inOut",
      });
    }

    function followSectionLink(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>("a[data-section-link]")
        : null;
      if (!link?.hash) return;
      const section = document.getElementById(link.hash.slice(1));
      if (!section) return;

      event.preventDefault();
      if (window.location.hash !== link.hash) window.history.pushState(null, "", link.hash);
      scrollToSection(section);
    }

    const onMotionPreference = () => {
      if (reducedMotion.matches && activeScroll?.isActive()) activeScroll.progress(1).kill();
    };
    document.addEventListener("click", followSectionLink);
    reducedMotion.addEventListener("change", onMotionPreference);
    if (isHome && pendingSection.current) {
      const id = pendingSection.current;
      pendingSection.current = null;
      // Let the home page measure its featured track before resolving the scroll target.
      frame = window.requestAnimationFrame(() => {
        const section = document.getElementById(id);
        if (section) scrollToSection(section);
      });
    }

    return () => {
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      activeScroll?.kill();
      document.removeEventListener("click", followSectionLink);
      reducedMotion.removeEventListener("change", onMotionPreference);
    };
  }, { dependencies: [isHome], revertOnUpdate: true });

  function closeMenu() {
    setMenuPath(null);
  }

  return (
    <header ref={headerRef} className="site-header" data-header
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          closeMenu();
          menuButton.current?.focus();
        }
      }}>
      <div className="shell header-grid">
        <Link className="monogram" href="/" aria-label={`mf. — ${profile.name} home`} onClick={closeMenu}>
          mf<span>.</span>
        </Link>
        <button className="menu-toggle" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="site-nav"
          ref={menuButton} onClick={() => setMenuPath(open ? null : pathname)}>
          <Mark name={open ? "close" : "menu"} />
        </button>
        <nav id="site-nav" className={`site-nav ${open ? "is-open" : ""}`} aria-label="Main navigation">
          <div className="site-nav__links">
            {navigation.map(({ id, label }) => isHome ? (
              <a key={id} href={`#${id}`} onClick={closeMenu} data-section-link>{label}</a>
            ) : (
              <Link key={id} href={`/#${id}`} scroll={false} onNavigate={() => {
                pendingSection.current = id;
                closeMenu();
              }}>{label}</Link>
            ))}
            <Link href={projectsPath} aria-current={pathname === projectsPath ? "page" : undefined} onClick={closeMenu}>
              Projects
            </Link>
            <a className="button nav-cv" href={profile.cvUrl} target="_blank" rel="noopener" aria-label="CV (opens in a new tab)" onClick={closeMenu}>CV</a>
          </div>
        </nav>
      </div>
    </header>
  );
}
