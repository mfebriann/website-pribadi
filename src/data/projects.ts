export type Project = {
  slug: string;
  title: string;
  category: string;
  overview: string;
  context?: string;
  contribution: string;
  highlights?: string[];
  stack: string[];
  featured?: boolean;
  publicLink?: { href: string; label: string; note?: string };
};

export const projects: Project[] = [
  {
    slug: "fyp-media",
    title: "FYP Media",
    category: "Digital media & talent platform",
    overview: "FYP Media brings news, digital content, and talent information together in a single online platform.",
    contribution: "I worked on the website using Laravel, Tailwind CSS, and Swiper.js, combining an editorial publishing experience with a dedicated talent section.",
    highlights: ["Articles", "Talent section", "Responsive layout", "Interactive content presentation"],
    stack: ["Laravel", "PHP", "Tailwind CSS", "Swiper.js"],
    featured: true,
    publicLink: { href: "https://fypmedia.id/", label: "Visit FYP Media" },
  },
  {
    slug: "youtz-media",
    title: "Youtz Media",
    category: "Digital publishing platform & editorial automation",
    overview: "Youtz Media is a digital news and content platform covering entertainment, technology, finance, lifestyle, and current affairs.",
    context: "The public-facing site helps readers discover articles across multiple categories. An internal submission workflow supports the editorial team alongside the publishing platform.",
    contribution: "I worked on the responsive publishing site using Laravel, Tailwind CSS, and Swiper.js. Our team also implemented an internal chatbot to support article submission and publishing.",
    highlights: ["Responsive article layouts", "Category browsing", "Interactive navigation", "Internal article submission chatbot"],
    stack: ["Laravel", "PHP", "Tailwind CSS", "Swiper.js"],
    featured: true,
    publicLink: { href: "https://youtzmedia.id/", label: "Visit Youtz Media" },
  },
  {
    slug: "xrun-mobile",
    title: "XRUN Mobile",
    category: "Mobile application & digital wallet experience",
    overview: "A React Native application developed for the XRUN ecosystem that included a digital wallet associated with XRUN’s cryptocurrency-based platform.",
    context: "The project extended my work into cross-platform development for the XRUN ecosystem.",
    contribution: "I worked on cross-platform mobile development with React Native, including the app’s digital wallet experience.",
    highlights: ["Mobile interface", "Digital wallet for XRUN coin", "XRUN ecosystem integration"],
    stack: ["React Native"],
    featured: true,
    publicLink: { href: "https://play.google.com/store/apps/details?id=run.xrun.xrunapp", label: "View on Google Play", note: "This case study covers historical development. The current Google Play listing describes XRUN as a rewards app." },
  },
  {
    slug: "david-wijaya",
    title: "David Wijaya",
    category: "Personal branding & financial education platform",
    overview: "A personal website bringing financial education, published articles, and interactive financial tools together in one place.",
    context: "The goal was to make financial information and practical tools accessible through a clear, intuitive experience.",
    contribution: "My work on the platform used Next.js and Tailwind CSS to bring the personal profile, published articles, financial calculators, and risk profiling experience together.",
    highlights: ["Personal profile", "Article publishing", "Financial calculators", "Financial risk profiling", "Responsive interface"],
    stack: ["Next.js", "React", "Tailwind CSS"],
    publicLink: { href: "https://davidwijaya.com/", label: "Visit David Wijaya" },
  },
  {
    slug: "xrun",
    title: "XRUN",
    category: "Web3 company profile",
    overview: "A corporate website presenting XRUN’s identity, products, and services in the Web3 ecosystem.",
    contribution: "I worked on the React.js site, translating XRUN’s technology-focused brand into a responsive online presence.",
    highlights: ["Company profile", "Web3 brand presentation", "Product information"],
    stack: ["React.js"],
    publicLink: { href: "https://www.xrun.run/", label: "Visit XRUN" },
  },
  {
    slug: "harly-law",
    title: "Harly Law",
    category: "Professional law firm website",
    overview: "A corporate website introducing Harly Law and its legal services.",
    contribution: "I worked on the WordPress site, which presents the firm’s profile, practice areas, and contact information in a structured format.",
    highlights: ["Firm profile", "Legal services", "Contact information", "Responsive layout"],
    stack: ["WordPress"],
    publicLink: { href: "https://harlylaw.com/", label: "Visit Harly Law" },
  },
  {
    slug: "mars-law-firm",
    title: "Mars Law Firm",
    category: "Legal services web platform",
    overview: "A Laravel-based website introducing Mars Law Firm, its attorneys, and its legal services.",
    contribution: "I worked on the web platform using Laravel and Tailwind CSS, with a focus on interface consistency, clarity, and usability.",
    highlights: ["Practice areas", "Attorney profiles", "Articles and news"],
    stack: ["Laravel", "PHP", "Tailwind CSS"],
    publicLink: { href: "https://marslawfirmoffice.com/", label: "Visit Mars Law Firm" },
  },
  {
    slug: "mcky-studio-labs",
    title: "MCKY Studio Labs",
    category: "Game studio corporate website",
    overview: "A company profile website presenting the game development studio’s identity, creative direction, and work.",
    contribution: "I worked on the component-based frontend using React, TypeScript, and Tailwind CSS.",
    highlights: ["Studio profile", "Component-based frontend", "Responsive interface"],
    stack: ["React", "TypeScript", "Tailwind CSS"],
    publicLink: { href: "https://mckystudiolabs.com/", label: "Visit MCKY Studio Labs" },
  },
];

export const featuredProjects = projects.filter((project) => project.featured);
export const additionalProjects = projects.filter((project) => !project.featured);
export const projectPath = (slug: string) => `/work/${slug}`;
