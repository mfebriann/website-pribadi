export const siteProfile = {
  monogram: "MF",
  name: "Muhammad Febrian",
  shortName: "Rian",
  role: "Software Engineer",
  badgeText: "Hello, I'm",
  heroDescription:
    "I'm a Software Engineer who loves building useful products, exploring new technologies, and sharing knowledge through code and writing.",
  aboutEyebrow: "ABOUT ME",
  aboutHeading: "A Little Bit About Me",
  aboutSummaryParagraphs: [
    "I'm a developer based in Indonesia, passionate about building great software, solving real-world problems, and constantly learning new things.",
    "When I'm not coding, I enjoy reading, exploring technology, and spending time with family and friends.",
  ],
  highlights: [
    {
      icon: "code",
      title: "Software Development",
      description: "React Native, Laravel, Next.js, and more.",
    },
    {
      icon: "graduation",
      title: "Continuous Learning",
      description: "Always exploring new technologies.",
    },
    {
      icon: "coffee",
      title: "A Coffee Enthusiast",
      description: "Good coffee, better ideas.",
    },
  ] as const,
  location: "Jakarta, Indonesia",
  availability: "Open to interesting software projects & technical writing",
  socials: {
    github: "https://github.com/mfebriann",
    linkedin: "https://www.linkedin.com/in/mfebriann/",
    email: "mailto:muhammadfebriyan86@gmail.com",
    emailDisplay: "muhammadfebriyan86@gmail.com",
  },
  experience: [
    {
      period: "2023 — Present",
      role: "Full-Stack & Mobile Developer",
      company: "Independent & Product Consulting",
      summary:
        "Designing and shipping cross-platform mobile applications with React Native alongside pragmatic Laravel and Next.js backends for Indonesian businesses and local communities.",
    },
    {
      period: "2021 — 2023",
      role: "Software Engineer",
      company: "Digital Product Studio",
      summary:
        "Built internal ERP dashboards, booking platforms, and REST APIs with a strong emphasis on maintainable schemas, clear UI hierarchy, and fast page loads.",
    },
    {
      period: "2019 — 2021",
      role: "Junior Web Developer",
      company: "Web Solutions Team",
      summary:
        "Started my professional journey crafting responsive web interfaces, integrating payment gateways, and learning how real users interact with everyday software.",
    },
  ],
  skills: [
    {
      group: "Frontend & Mobile",
      items: ["Next.js", "React", "React Native", "TypeScript", "Tailwind CSS"],
    },
    {
      group: "Backend & Data",
      items: ["Laravel", "PHP", "Node.js", "PostgreSQL", "MySQL", "REST APIs"],
    },
    {
      group: "Tooling & Craft",
      items: ["Git", "Docker", "shadcn/ui", "Figma", "Linux / WSL", "CI/CD"],
    },
  ],
} as const;
