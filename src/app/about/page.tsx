import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Code2,
  Coffee,
  GraduationCap,
  Mail,
  MapPin,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollRevealSection } from "@/components/motion/gsap-motion";
import { siteProfile } from "@/data/profile";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About",
  description: `Learn more about ${siteProfile.name}, a Software Engineer based in Indonesia.`,
  alternates: { canonical: "/about" },
  openGraph: {
    type: "profile",
    url: "/about",
    title: `About — ${siteProfile.name}`,
    description: `Learn more about ${siteProfile.name}, a Software Engineer based in Indonesia.`,
    images: ["/images/hero-desk.jpg"],
  },
};

const iconMap = {
  code: Code2,
  graduation: GraduationCap,
  coffee: Coffee,
} as const;

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Intro Hero */}
      <ScrollRevealSection immediate>
        <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p
              data-reveal-heading
              className="text-xs font-semibold uppercase tracking-[0.08em] text-blue-600 dark:text-blue-400"
            >
              {siteProfile.aboutEyebrow}
            </p>
            <h1
              data-reveal-heading
              className="mt-1.5 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
            >
              Hi, I&apos;m {siteProfile.name}
            </h1>
            <div
              data-reveal-item
              className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground"
            >
              <MapPin className="size-4 text-blue-600 dark:text-blue-400" />
              <span>{siteProfile.location}</span>
            </div>

            <div
              data-reveal-item
              className="mt-5 space-y-4 text-[15px] leading-relaxed text-muted-foreground sm:text-base"
            >
              {siteProfile.aboutSummaryParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
              <p>
                I believe good software feels calm and dependable. Whether
                designing mobile apps in React Native, structuring clean backend APIs
                in Laravel, or crafting fast web interfaces with Next.js and
                Tailwind CSS, I care deeply about simplicity and
                maintainability.
              </p>
            </div>

            <div data-reveal-item className="mt-7 flex flex-wrap gap-3">
              <a
                href={siteProfile.socials.email}
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "h-11 rounded-full px-6 text-sm"
                )}
              >
                <Mail className="size-4" />
                <span>Get in Touch</span>
              </a>
              <Link
                href="/projects"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 rounded-full px-6 text-sm"
                )}
              >
                <span>Explore Projects</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          <div data-reveal-item className="lg:col-span-5">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-muted shadow-sm">
              <Image
                src="/images/hero-desk.jpg"
                alt="Muhammad Febrian's desk setup"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 420px"
                className="object-cover"
              />
            </div>
          </div>
        </section>
      </ScrollRevealSection>

      {/* Core Pillars */}
      <ScrollRevealSection>
        <section className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {siteProfile.highlights.map((item) => {
            const Icon = iconMap[item.icon];
            return (
              <div
                key={item.title}
                data-reveal-item
                className="rounded-2xl border border-border bg-card p-6"
              >
                <div className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                  <Icon className="size-5" />
                </div>
                <h2 className="mt-4 text-base font-bold text-foreground">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            );
          })}
        </section>
      </ScrollRevealSection>

      {/* Tech Stack */}
      <ScrollRevealSection>
        <section className="mt-16">
          <h2
            data-reveal-heading
            className="text-2xl font-bold tracking-tight text-foreground"
          >
            Tools & Technologies
          </h2>
          <p
            data-reveal-heading
            className="mt-2 text-sm text-muted-foreground sm:text-base"
          >
            Technologies I work with regularly to bring ideas from concept to
            production.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {siteProfile.skills.map((group) => (
              <div
                key={group.group}
                data-reveal-item
                className="rounded-2xl border border-border bg-card p-6"
              >
                <h3 className="text-sm font-semibold text-foreground">
                  {group.group}
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <Badge
                      key={skill}
                      variant="secondary"
                      className="rounded-md px-2.5 py-1 text-xs font-medium"
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </ScrollRevealSection>

      {/* Experience */}
      <ScrollRevealSection>
        <section className="mt-16">
          <h2
            data-reveal-heading
            className="text-2xl font-bold tracking-tight text-foreground"
          >
            Experience
          </h2>
          <div className="mt-6 space-y-4">
            {siteProfile.experience.map((item) => (
              <div
                key={item.period}
                data-reveal-item
                className="rounded-2xl border border-border bg-card p-6"
              >
                <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                  <h3 className="text-base font-bold text-foreground">
                    {item.role}
                  </h3>
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                    {item.period}
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-foreground/80">
                  {item.company}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>
        </section>
      </ScrollRevealSection>
    </main>
  );
}
