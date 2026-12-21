const givenName = "Muhammad";
const familyName = "Febrian";

export const profile = {
  name: `${givenName} ${familyName}`,
  givenName,
  familyName,
  role: "Software Engineer",
  location: "Jakarta, Indonesia",
  email: "muhammadfebriyan86@gmail.com",
  school: "SMK Negeri 54 Jakarta",
  cvUrl: "/documents/CV_Muhammad-Febrian.pdf",
  headline: "I Build What Matters.",
  introduction:
    "A Jakarta-based Software Engineer building web platforms, mobile applications, and digital products across industries since 2022.",
  biography: [
    "I’m Muhammad Febrian, a Software Engineer based in Jakarta, Indonesia. I’ve been turning ideas into digital products since 2022.",
    "My journey has taken me across different industries, from digital media and financial education to Web3, mobile applications, and professional services. Each project has brought new challenges, different technologies, and opportunities to approach problems from a new perspective.",
    "I work across frontend and backend development, building responsive interfaces, developing application logic, and connecting the pieces that make a product work.",
    "What I enjoy most about software engineering is understanding a problem, exploring possible solutions, and turning an idea into something people can actually use.",
    "For me, writing code is only part of the process. The real value comes from building software that is useful, maintainable, and thoughtfully engineered.",
  ],
  socials: [
    { label: "LinkedIn", description: "Professional journey", url: "https://www.linkedin.com/in/mfebriann/" },
    { label: "GitHub", description: "Code & repositories", url: "https://github.com/mfebriann/" },
    { label: "GitLab", description: "Development projects", url: "https://gitlab.com/mfebrian" },
  ],
};

export const copy = {
  about: {
    title: "Beyond the code.",
    statement: ["Different industries.", "Different challenges.", "One engineering mindset."],
  },
  work: {
    title: ["Selected", "work"],
    introduction: "A collection of web platforms, mobile applications, and digital experiences I’ve worked on across industries. My work spans frontend development, backend systems, content platforms, and mobile applications.",
  },
  experience: {
    title: ["Built through", "experience"],
    introduction: "From crafting interfaces to developing complete applications, every role has shaped how I approach software engineering today.",
    reflection: "From building my first production interfaces to working across fullstack systems and mobile applications, I’ve learned to understand the problem, make thoughtful decisions, and continuously improve the way we build.",
  },
  toolkit: {
    title: ["Tools change.", "The mindset", "stays"],
    introduction: "Over the years, I’ve worked with different technologies to solve different kinds of problems. I start with the requirements, then choose the tools that make the most sense for the product, the team, and the people using it.",
  },
  contact: {
    title: ["Let’s build", "together"],
    introduction: "Have an idea, a project, or a technical challenge? Tell me what you’re working on. I’d love to hear about it and explore how we can bring it to life.",
    formTitle: "Start a conversation.",
    formIntroduction: "Tell me a little about your project. A few details are enough to get started.",
    privacy: "I’ll use these details to review and respond to your inquiry. The portfolio stores no inquiry records. When enabled, email delivery uses Resend.",
  },
};

export const seo = {
  title: "Muhammad Febrian — Software Engineer & Fullstack Developer",
  description: "Explore the portfolio of Muhammad Febrian, a Jakarta-based Software Engineer building web applications, mobile experiences, and digital products with React, Next.js, Laravel, and React Native.",
  ogTitle: "Muhammad Febrian — Engineering with Purpose.",
  ogDescription: "Software Engineer based in Jakarta, Indonesia. Explore my work, engineering experience, and projects across web and mobile development.",
};

type Role = {
  company: string;
  title: string;
  dates: string;
  context: string;
  description: string;
  current?: boolean;
};

export const experience: Role[] = [
  { company: "PT Sukses Kreasindo Sanjaya", title: "Software Engineer", dates: "Apr 2026–Present", context: "Contract · On-site · Jakarta, Indonesia", description: "Built an enterprise resource planning (ERP) system for two flexible packaging companies in Indonesia using Laravel, React, and Inertia.", current: true },
  { company: "DB Klik", title: "Fullstack Developer", dates: "Jan 2026–Apr 2026", context: "Internship · Remote · Indonesia", description: "Developed an e-commerce operations portal using Laravel and MySQL to manage online transactions, product catalogs, inventory, and promotions. The portal also included reporting and analytics." },
  { company: "Youtz Media", title: "Information Technology Web Developer", dates: "May 2025–Apr 2026", context: "Part-time · Remote", description: "Designed the interface in Figma and built an article publishing website for young readers using Laravel, Tailwind CSS, and MySQL. Built a Telegram chatbot for publishing articles to the site." },
  { company: "XRUN LLC", title: "Fullstack Developer", dates: "Sep 2022–May 2025", context: "Full-time", description: "Developed XRUN and MetaHint, cryptocurrency wallet apps for Android and iOS, using React Native. Also worked on Web3 projects and built a company profile website using PHP and Bootstrap." },
  { company: "Zalepik Studio", title: "WordPress Developer", dates: "Aug 2022–Sep 2022", context: "Freelance · Indonesia", description: "Maintained a WordPress store for herbal remedies, fixed layout issues, and uploaded product listings." },
  { company: "Youth Ranger Indonesia", title: "Frontend Developer", dates: "Mar 2022–Aug 2022", context: "Jakarta, Indonesia", description: "Designed a youth-focused company profile website in Figma and built it using HTML and CSS." },
  { company: "Boosternesia Inc.", title: "Frontend Developer", dates: "Jan 2022–Mar 2022", context: "Internship · Bandung, West Java, Indonesia", description: "Designed a website for English language courses in Figma and built it using HTML and CSS." },
];

export const toolkit = [
  { title: "Frontend Engineering", introduction: "Building responsive, interactive, and maintainable web interfaces.", tools: ["React.js", "Next.js", "TypeScript", "Tailwind CSS", "Bootstrap"] },
  { title: "Backend & Database", introduction: "Developing application logic, integrating services, and working with data.", tools: ["Laravel", "Node.js", "MySQL"] },
  { title: "Mobile & CMS", introduction: "Creating cross-platform mobile experiences and content-driven websites.", tools: ["React Native", "WordPress"] },
  { title: "Development Workflow", introduction: "Working with version control and application delivery processes.", tools: ["Git", "CI/CD"] },
];

export const navigation = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];
