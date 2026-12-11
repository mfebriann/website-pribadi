import type { StaticImageData } from "next/image";
import muhammadFebrian from "@/assets/profile/muhammad-febrian.webp";
import davidWijaya from "@/assets/projects/david-wijaya.webp";
import fypMedia from "@/assets/projects/fyp-media.webp";
import harlyLaw from "@/assets/projects/harly-law.webp";
import kumpulanPertemananBot from "@/assets/projects/kumpulan-pertemanan-bot.webp";
import marsLawFirm from "@/assets/projects/mars-law-firm.webp";
import mckyStudioLabs from "@/assets/projects/mcky-studio-labs.webp";
import xrun from "@/assets/projects/xrun.webp";
import xrunMobile from "@/assets/projects/xrun-mobile.webp";
import youtzMedia from "@/assets/projects/youtz-media.webp";
import youtzMediaBot from "@/assets/projects/youtz-media-bot.webp";

export type PortfolioImage = {
  src: string | StaticImageData;
  alt: string;
  position?: string;
  layout?: "portrait";
  caption?: string;
};

// Use an imported image or a public path with confirmed usage permission.
export const assets: {
  portrait?: PortfolioImage;
  about?: PortfolioImage;
  projects: Partial<Record<string, PortfolioImage>>;
} = {
  portrait: { src: muhammadFebrian, alt: "Portrait of Muhammad Febrian", position: "center 22%" },
  projects: {
    "youtz-media": { src: youtzMedia, alt: "Youtz Media homepage with category navigation and a featured news carousel." },
    "youtz-media-bot": {
      src: youtzMediaBot, alt: "Telegram profile for Youtz Media Bot with the Youtz Media logo and article-upload bio.",
      layout: "portrait", caption: "Youtz Media Bot profile on Telegram",
    },
    "kumpulan-pertemanan-bot": {
      src: kumpulanPertemananBot, alt: "Telegram profile for Kumpulan Pertemanan Bot with a description of its connected groups.",
      layout: "portrait", caption: "Kumpulan Pertemanan Bot profile on Telegram",
    },
    "david-wijaya": { src: davidWijaya, alt: "David Wijaya’s homepage with his profile, portrait, and links to financial education tools." },
    "fyp-media": { src: fypMedia, alt: "FYP Media homepage with sections for news and talent." },
    xrun: { src: xrun, alt: "Current XRUN homepage introducing its face authentication product." },
    "xrun-mobile": {
      src: xrunMobile,
      alt: "XRUN Mobile sign-in screen with account login and email OTP options.",
      layout: "portrait",
      caption: "XRUN Mobile sign-in screen",
    },
    "harly-law": { src: harlyLaw, alt: "Harly Law homepage showing the firm’s introduction over a city skyline." },
    "mars-law-firm": { src: marsLawFirm, alt: "Mars Law Firm homepage with its legal services introduction and consultation link." },
    "mcky-studio-labs": { src: mckyStudioLabs, alt: "MCKY Studio Labs homepage with a game character and studio navigation." },
  },
};
