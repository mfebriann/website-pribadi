import { cookies } from "next/headers";
import type { Language } from "./ask-language";

export async function siteLanguage(): Promise<Language> {
  return (await cookies()).get("portfolio-language")?.value === "id" ? "id" : "en";
}
