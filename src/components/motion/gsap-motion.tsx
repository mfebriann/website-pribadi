"use client";

import * as React from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

interface MotionContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function HeroMotion({ children, className }: MotionContainerProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const heroItems = root.querySelectorAll("[data-hero-item]");
        const heroMedia = root.querySelector("[data-hero-media]");
        const orbTop = root.querySelector("[data-hero-orb-top]");
        const orbBottom = root.querySelector("[data-hero-orb-bottom]");

        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        if (heroItems.length > 0) {
          tl.from(heroItems, {
            y: 18,
            opacity: 0,
            duration: 0.65,
            stagger: 0.08,
            clearProps: "transform,opacity",
          });
        }

        if (heroMedia) {
          tl.from(
            heroMedia,
            {
              y: 22,
              scale: 0.97,
              opacity: 0,
              duration: 0.8,
              clearProps: "transform,opacity",
            },
            "-=0.45"
          );
        }

        if (orbTop) {
          gsap.to(orbTop, {
            yPercent: 18,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: 1,
            },
          });
        }

        if (orbBottom) {
          gsap.to(orbBottom, {
            yPercent: -16,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: 1,
            },
          });
        }
      });
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

export function ScrollRevealSection({
  children,
  className,
  immediate = false,
}: MotionContainerProps & { immediate?: boolean }) {
  const containerRef = React.useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const headings = root.querySelectorAll("[data-reveal-heading]");
        const items = root.querySelectorAll("[data-reveal-item]");

        const scrollConfig = immediate
          ? undefined
          : {
              trigger: root,
              start: "top 86%",
              once: true,
            };

        if (headings.length > 0) {
          gsap.from(headings, {
            y: 16,
            opacity: 0,
            duration: 0.55,
            stagger: 0.06,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: scrollConfig,
          });
        }

        if (items.length > 0) {
          gsap.from(items, {
            y: 22,
            opacity: 0,
            duration: 0.65,
            stagger: 0.09,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: scrollConfig,
          });
        }
      });
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

export function ProjectsMotion({
  children,
  className,
  filterKey = "all",
  immediate = false,
}: MotionContainerProps & {
  filterKey?: string;
  immediate?: boolean;
}) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const isFirstRender = React.useRef(true);

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const headings = root.querySelectorAll("[data-reveal-heading]");
        const cards = root.querySelectorAll("[data-project-card]");
        const mockups = root.querySelectorAll("[data-project-mockup-inner]");

        const isFilterTransition = !isFirstRender.current;
        isFirstRender.current = false;

        if (!isFilterTransition && headings.length > 0) {
          gsap.from(headings, {
            y: 16,
            opacity: 0,
            duration: 0.55,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: immediate
              ? undefined
              : {
                  trigger: root,
                  start: "top 86%",
                  once: true,
                },
          });
        }

        if (cards.length > 0) {
          gsap.from(cards, {
            y: isFilterTransition ? 14 : 26,
            scale: 0.985,
            opacity: 0,
            duration: isFilterTransition ? 0.45 : 0.7,
            stagger: isFilterTransition ? 0.06 : 0.1,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger:
              isFilterTransition || immediate
                ? undefined
                : {
                    trigger: root,
                    start: "top 85%",
                    once: true,
                  },
          });
        }

        mockups.forEach((mockup) => {
          gsap.fromTo(
            mockup,
            { y: -7 },
            {
              y: 7,
              ease: "none",
              scrollTrigger: {
                trigger: mockup,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8,
              },
            }
          );
        });
      });
    },
    { scope: containerRef, dependencies: [filterKey], revertOnUpdate: true }
  );

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

export function ProjectDetailMotion({
  children,
  className,
}: MotionContainerProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const headers = root.querySelectorAll("[data-detail-header]");
        const showcase = root.querySelector("[data-detail-showcase]");
        const mockup = root.querySelector("[data-project-mockup-inner]");
        const sections = root.querySelectorAll("[data-detail-section]");
        const highlights = root.querySelectorAll("[data-detail-highlight]");

        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        if (headers.length > 0) {
          tl.from(headers, {
            y: 16,
            opacity: 0,
            duration: 0.55,
            stagger: 0.07,
            clearProps: "transform,opacity",
          });
        }

        if (showcase) {
          tl.from(
            showcase,
            {
              y: 22,
              scale: 0.97,
              opacity: 0,
              duration: 0.75,
              clearProps: "transform,opacity",
            },
            "-=0.3"
          );
        }

        if (mockup && showcase) {
          gsap.fromTo(
            mockup,
            { y: -10 },
            {
              y: 10,
              ease: "none",
              scrollTrigger: {
                trigger: showcase,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.9,
              },
            }
          );
        }

        sections.forEach((section) => {
          gsap.from(section, {
            y: 22,
            opacity: 0,
            duration: 0.65,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: section,
              start: "top 86%",
              once: true,
            },
          });
        });

        if (highlights.length > 0) {
          gsap.from(highlights, {
            x: -10,
            opacity: 0,
            duration: 0.45,
            stagger: 0.07,
            ease: "power2.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: highlights[0],
              start: "top 88%",
              once: true,
            },
          });
        }
      });
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
