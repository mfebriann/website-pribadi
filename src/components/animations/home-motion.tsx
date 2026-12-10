"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function HomeMotion() {
  useGSAP(() => {
    const media = gsap.matchMedia();
    const get = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector);

    media.add("(prefers-reduced-motion: no-preference)", () => {
      if (window.scrollY < 80 && !window.location.hash) {
        gsap.timeline({ defaults: { ease: "power3.out" } })
          .from("[data-hero-name]", { yPercent: 105, duration: 0.91, stagger: 0.095 }, 0.04)
          .from('[data-portrait="hero"] .portrait-plate__image', { clipPath: "inset(0 0 100% 0)", duration: 1.19 }, 0)
          .from("[data-hero-copy], .site-nav__links", { y: 9, opacity: 0.7, duration: 0.58, stagger: 0.055 }, 0.43);
      }

      gsap.utils.toArray<HTMLElement>("[data-about-line]").forEach((line, index) => {
        gsap.from(line, {
          color: "#74766d",
          y: 24,
          ease: "none",
          scrollTrigger: { trigger: line, start: `top ${95 - index * 3}%`, end: `top ${68 - index * 3}%`, scrub: true },
        });
      });
      gsap.fromTo('[data-portrait="about"] .portrait-plate__image', { y: -10 }, {
        y: 10, ease: "none",
        scrollTrigger: { trigger: '[data-portrait="about"]', start: "top bottom", end: "bottom top", scrub: true },
      });
      gsap.utils.toArray<HTMLElement>("[data-role]").forEach((role) => {
        gsap.from(role, { y: 12, opacity: 0.67, duration: 0.65, ease: "power2.out", scrollTrigger: { trigger: role, start: "top 92%", once: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-section-reveal]").forEach((heading) => {
        gsap.from(heading, { y: 33, opacity: 0.7, duration: 0.85, ease: "power3.out",
          scrollTrigger: { trigger: heading, start: "top 91%", once: true } });
      });
    });

    media.add("(max-width: 1079px) and (prefers-reduced-motion: no-preference), (max-height: 719px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-featured-slide] .project-plate").forEach((plate) => {
        gsap.fromTo(plate, { clipPath: "inset(10% 5% 12% 5% round 5px)", y: 22 },
          { clipPath: "inset(0% 0% 0% 0% round 5px)", y: 0, ease: "none",
            scrollTrigger: { trigger: plate.parentElement, start: "top 96%", end: "top 71%", scrub: 0.2 } });
      });
    });

    media.add("(min-width: 1080px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)", () => {
      const region = get("[data-featured-region]");
      const panel = get("[data-featured]");
      const viewport = get("[data-featured-viewport]");
      const track = get("[data-featured-track]");
      const count = get("[data-featured-count]");
      const bar = get("[data-featured-progress]");
      if (!region || !panel || !viewport || !track || !count || !bar) return;
      const slides = [...track.querySelectorAll<HTMLElement>("[data-featured-slide]")];

      panel.classList.add("is-pinned");
      const distance = () => Math.max(1, track.scrollWidth - viewport.clientWidth);
      const progressScale = gsap.quickSetter(bar, "scaleX");
      let activeIndex = 0;
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        onUpdate() {
          const progress = this.progress();
          const index = Math.round(progress * (slides.length - 1));
          progressScale((1 + progress * (slides.length - 1)) / slides.length);
          if (index !== activeIndex) {
            activeIndex = index;
            count.textContent = String(index + 1).padStart(2, "0");
          }
        },
        scrollTrigger: {
          trigger: region, pin: panel, start: () => `top ${(get("[data-header]")?.offsetHeight ?? 0) + 12}px`, end: () => `+=${distance()}`,
          scrub: 0.38, anticipatePin: 1, invalidateOnRefresh: true,
        },
      });
      const focusSlide = (event: FocusEvent) => {
        if (!(event.target instanceof HTMLElement) || !event.target.matches(":focus-visible")) return;
        const slide = event.target.closest<HTMLElement>("[data-featured-slide]");
        const trigger = tween.scrollTrigger;
        if (!slide || !trigger) return;
        const progress = (slide.offsetLeft - slides[0].offsetLeft) / distance();
        trigger.getTween()?.pause();
        trigger.scroll(trigger.start + progress * (trigger.end - trigger.start));
        trigger.update();
        tween.progress(progress);
      };
      viewport.addEventListener("focusin", focusSlide);
      // A late font swap can change the track width and the measured pin offset.
      let mounted = true;
      void document.fonts.ready.then(() => { if (mounted) ScrollTrigger.refresh(); });
      return () => {
        mounted = false;
        viewport.removeEventListener("focusin", focusSlide);
        panel.classList.remove("is-pinned");
        bar.style.removeProperty("transform");
        count.textContent = "01";
      };
    });

    media.add("(min-width: 1080px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const preview = get("[data-preview]");
      const links = gsap.utils.toArray<HTMLElement>("[data-preview-link]");
      const button = get("[data-magnetic]");
      const controller = new AbortController();
      const options = { signal: controller.signal };
      if (preview) {
        const frames = [...preview.children];
        const move = gsap.quickTo(preview, "y", { duration: 0.32, ease: "power3.out" });
        const fade = gsap.quickTo(preview, "opacity", { duration: 0.23, ease: "power2.out" });
        links.forEach((link, index) => {
          const show = () => {
            frames.forEach((frame, frameIndex) => frame.classList.toggle("is-active", frameIndex === index));
            const start = links[0].getBoundingClientRect().top;
            const center = link.getBoundingClientRect().top - start + link.offsetHeight / 2;
            const limit = links[links.length - 1].getBoundingClientRect().bottom - start - preview.offsetHeight;
            move(gsap.utils.clamp(0, Math.max(0, limit), center - preview.offsetHeight / 2));
            fade(1);
          };
          const hide = () => fade(0);
          link.addEventListener("pointerenter", show, options);
          link.addEventListener("pointerleave", () => { if (!link.matches(":focus-visible")) hide(); }, options);
          link.addEventListener("focus", show, options);
          link.addEventListener("blur", () => { if (!link.matches(":hover")) hide(); }, options);
        });
      }
      const label = button?.querySelector("span");
      if (button && label) {
        const x = gsap.quickTo(label, "x", { duration: 0.25, ease: "power3.out" });
        const y = gsap.quickTo(label, "y", { duration: 0.25, ease: "power3.out" });
        button.addEventListener("pointermove", (event) => {
          const box = button.getBoundingClientRect();
          x((event.clientX - box.left - box.width / 2) * 0.06);
          y((event.clientY - box.top - box.height / 2) * 0.15);
        }, options);
        button.addEventListener("pointerleave", () => { x(0); y(0); }, options);
      }
      return () => {
        controller.abort();
        preview?.querySelectorAll(".is-active").forEach((item) => item.classList.remove("is-active"));
      };
    });

    return () => media.revert();
  }, []);
  return null;
}
