# GSAP motion storyboard
Balanced cinematic motion, not an experimental demo. GSAP Timeline, ScrollTrigger, SplitText, Flip, quickTo, matchMedia and @gsap/react where appropriate. Verify installed versions and official docs. Lenis optional; synchronize with GSAP ticker/ScrollTrigger and avoid duplicate RAF loops. Native scrolling must work without it.

1. Hero: optional short mf. intro, then masked name reveal, portrait mask, navigation and CTA stagger. Total ~1–1.5s; never block access or fake loading. Use transforms and opacity, avoid layout shifts.
2. About: scroll-linked text highlighting for three statements, followed by biography and subtle portrait parallax. Keep text readable even before reveal; reduced motion shows final state.
3. Featured work: desktop sticky/pinned horizontal sequence of exactly three projects, large real screenshots, title, category, stack, link and progress indicator. Use measured track overflow, scrub and refresh on resize/assets; no scroll hijack. Provide keyboard-accessible links and a non-pinned vertical layout on mobile and reduced motion. Avoid trapping focus in offscreen slides.
4. Additional work: numbered list, subtle hover image preview with quickTo, only on fine pointer devices; focus equivalent and static mobile presentation. Optional Flip for layout transitions if robust.
5. Experience: understated timeline reveal, current role marker; no repeated elaborate effects.
6. Toolkit: accessible accordion with height/opacity or Flip transition; buttons with aria-expanded and controls; no hover-only content.
7. Contact: subtle magnetic CTA for fine pointers, no movement that interferes with click targets. Footer typography reveal optional.

Micro-interactions ~150–300ms; section reveals ~500–900ms; use restrained easing such as power3.out. Avoid bouncing, constant floating, cursor followers, long preloaders, heavy WebGL and animating every element. Respect prefers-reduced-motion via matchMedia, clean up contexts and listeners on unmount, prevent duplicate triggers, ensure SSR content visible without JS, test route transitions and resize. Use responsive breakpoints and performance profiling. Do not use Framer Motion alongside GSAP by default. Three.js/WebGL not required.
