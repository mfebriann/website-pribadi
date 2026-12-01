export type ProjectCategory = "Mobile App" | "E-commerce" | "Web App";

export interface ProjectItem {
  slug: string;
  title: string;
  category: ProjectCategory;
  shortDescription: string;
  fullDescription: string;
  year: string;
  role: string;
  featured: boolean;
  mockupType: "rt10" | "rental" | "erp" | "notes";
  techStack: string[];
  problem: string;
  solution: string;
  highlights: string[];
  liveUrl?: string;
  repoUrl?: string;
}

export const projects: ProjectItem[] = [
  {
    slug: "rt-10-app",
    title: "RT 10 App",
    category: "Mobile App",
    shortDescription:
      "A community app for RT 10 residents, featuring announcements, events, and financial reports.",
    fullDescription:
      "RT 10 App helps neighborhood administrators and residents communicate clearly without scattered chat messages. Announcements, monthly dues transparency, event schedules, and citizen requests live in one calm mobile experience.",
    year: "2025",
    role: "Mobile & Backend Developer",
    featured: true,
    mockupType: "rt10",
    techStack: ["React Native", "TypeScript", "Laravel", "PostgreSQL", "Firebase"],
    problem:
      "Important neighborhood announcements and monthly cash-flow reports frequently got buried inside long WhatsApp threads, leaving residents unsure about event dates or payment status.",
    solution:
      "Built a lightweight React Native mobile application paired with a Laravel REST API so RT coordinators can publish structured notices, track monthly iuran transparency, and notify residents cleanly.",
    highlights: [
      "Real-time community announcements with read confirmations",
      "Monthly financial ledger and transparent kas RT breakdown",
      "Resident event calendar with RSVP reminders",
      "Fast offline-friendly caching for low-bandwidth connections",
    ],
    repoUrl: "https://github.com/mfebriann",
  },
  {
    slug: "jakarta-motorcycle-rental",
    title: "Jakarta Motorcycle Rental",
    category: "E-commerce",
    shortDescription:
      "A modern motorcycle rental platform with online booking and flexible options.",
    fullDescription:
      "A clean booking storefront built for travelers and daily commuters in Jakarta who want transparent pricing, real-time bike availability, and effortless pickup or delivery scheduling.",
    year: "2025",
    role: "Full-Stack Developer",
    featured: true,
    mockupType: "rental",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Laravel API", "Midtrans"],
    problem:
      "Customers previously had to inquire manually across social media just to confirm scooter availability, helmet options, and deposit terms.",
    solution:
      "Designed an intuitive web platform with date-range availability filtering, clear daily/weekly rate breakdowns, and instant WhatsApp & online payment confirmation.",
    highlights: [
      "Instant fleet availability search by rental duration",
      "Transparent pricing calculator with optional gear add-ons",
      "Mobile-first booking flow designed for tourists on the go",
      "Admin fleet calendar to prevent double bookings",
    ],
    liveUrl: "https://example.com",
  },
  {
    slug: "lite-erp",
    title: "Lite ERP",
    category: "Web App",
    shortDescription:
      "An ERP system for business operations, including purchase, inventory, and more.",
    fullDescription:
      "Lite ERP strips away bloated enterprise complexity so growing SMEs can manage purchase orders, stock movements, supplier invoices, and sales analytics from a fast, clutter-free web workspace.",
    year: "2024",
    role: "Lead Full-Stack Engineer",
    featured: true,
    mockupType: "erp",
    techStack: ["Laravel", "Next.js", "TypeScript", "MySQL", "Tailwind CSS"],
    problem:
      "Small distribution teams outgrew spreadsheets but found traditional ERP suites slow, intimidating, and overly expensive to maintain.",
    solution:
      "Created a focused operational dashboard unifying purchasing, warehouse stock adjustments, invoice tracking, and low-stock alerts with keyboard-friendly tables.",
    highlights: [
      "End-to-end purchase order to warehouse receiving workflow",
      "Multi-warehouse stock ledger with audit trails",
      "Role-based permissions for finance, warehouse, and purchasing",
      "Exportable monthly summaries for accounting reconciliation",
    ],
    repoUrl: "https://github.com/mfebriann",
  },
  {
    slug: "catat-uang-workspace",
    title: "CatatUang Minimal",
    category: "Web App",
    shortDescription:
      "A distraction-free personal cashflow and budgeting tracker built for clarity and speed.",
    fullDescription:
      "Built out of a personal need for a quiet, spreadsheet-inspired expense tracker without noisy ads or complex financial jargon.",
    year: "2024",
    role: "Creator & Developer",
    featured: false,
    mockupType: "notes",
    techStack: ["Next.js", "Tailwind CSS", "shadcn/ui", "SQLite"],
    problem:
      "Most budgeting apps overwhelm daily logging with gamification, charts nobody reads, and slow multi-step modals.",
    solution:
      "Crafted a fast keyboard-first transaction ledger with clean monthly category budgets and instant CSV export.",
    highlights: [
      "Sub-second entry logging with smart category presets",
      "Clean monthly spending breakdown without chart bloat",
      "Local-first export and backup in standard CSV",
    ],
  },
];

export function getFeaturedProjects(): ProjectItem[] {
  return projects.filter((project) => project.featured);
}

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return projects.find((project) => project.slug === slug);
}
