# Implementation roadmap
1. Inspect workspace, git status, Node/package manager, available skills/browser tools; report conflicts. Initialize only if empty.
2. Establish tokens, typography, responsive grid, content schemas, route architecture. Suggested folders: src/app, src/components/{sections,animations,ui}, src/data, src/hooks, src/lib, src/styles, public/images/{profile,projects}, public/fonts, public/documents, content/projects, docs. Keep root AGENTS.md. Add README and .env.example.
3. Populate all eight projects, seven roles, twelve skills and English copy from specs. Mark unknowns. Create asset manifest and placeholders.
4. Build accessible static layout and case study routes before motion. Ensure three featured projects and five additional links.
5. Implement GSAP storyboard with mobile and reduced-motion variants. Test scroll, resize, navigation and cleanup.
6. Implement contact server integration, validation and abuse protection; mock delivery for tests until credentials supplied.
7. Run dev server; capture actual screenshots at 1440, 768, 390px. Review typography, whitespace, alignment, visual hierarchy, imagery, repetitive patterns and motion. Fix and recapture. Use Playwright if available; if not, report limitation rather than claim visual review.
8. Run lint, typecheck, build and browser tests; verify links, keyboard, reduced motion, responsive overflow, form states and SEO. Report results and remaining issues.
9. Prepare deployment instructions and asset/config checklist. Do not deploy without approval.

Acceptance: complete homepage and eight project routes, three cinematic featured projects, five discoverable additional projects, seven experience entries, twelve skills, working form validation and configured delivery or explicit unavailable state, no fabricated content, responsive accessible layout, verified build/test results. Keep optional features out of first release.
