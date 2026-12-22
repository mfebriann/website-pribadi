import { projectDescriptions, roleDescriptions } from "../data/ask-id";
import { experienceDuration } from "./experience-duration";
import { detectLanguage, type Language } from "./ask-language";
import { experience, profile, toolkit } from "../data/portfolio";
import { projectPath, projects } from "../data/projects";

export type Source = { label: string; href: string };
export type Answer = {
  text: string;
  items: { title: string; detail: string }[];
  sources: Source[];
  generated: boolean;
  calculated?: boolean;
  alternatives?: boolean;
  language: Language;
};

const records = [
  ...projects.map(project => ({
    label: project.title,
    href: projectPath(project.slug),
    summary: project.category,
    summaryId: projectDescriptions[project.slug],
    detailId: projectDescriptions[project.slug] + " Teknologi yang digunakan meliputi " + project.stack.join(", ") + ".",
    text: [project.overview, project.contribution, project.highlights?.join(". "), "Stack: " + project.stack.join(", ")].filter(Boolean).join(" "),
    detail: project.overview + " Stack: " + project.stack.join(", ") + ".",
    featured: project.featured,
    kind: "project",
  })),
  ...experience.map(role => ({
    label: role.company,
    href: "/#experience",
    summary: role.title + " · " + role.dates,
    summaryId: role.title + " · " + role.dates.replace("Present", "sekarang").replace("May", "Mei").replace("Aug", "Agu"),
    detailId: roleDescriptions[role.company],
    text: role.context + ". " + role.description,
    detail: role.description,
    featured: role.current,
    kind: "role",
  })),
];

const aliases: Record<string, string> = {
  aja: "saja", udah: "sudah", udh: "sudah", bikin: "built", dibuatnya: "built",
  ngerjain: "worked", dibuatkan: "built", mengerjakan: "worked", bangun: "built",
  membangun: "built", garap: "worked", digarap: "worked", buat: "built", buatnya: "built",
  karya: "projects", karyanya: "projects", proyeknya: "projects", projectnya: "projects",
  portofolio: "portfolio", pengalamannya: "experience", magang: "internship",
  keahliannya: "skills", skillset: "skills", kemampuanmu: "skills", stacknya: "stack",
  dikontak: "dihubungi", contactable: "contact", surelnya: "email",
  karir: "career", karier: "career", kemampuan: "skills", pemrograman: "languages", perangkat: "tools",
  situs: "website", peran: "role", pekerjaan: "work", perusahaan: "company", bekerja: "work",
  kerjakan: "worked", dikerjakan: "worked", dibuat: "built", terbaru: "latest", utama: "featured",
  proyek: "projects", projek: "projects", project: "projects", pengalaman: "experience",
  keahlian: "skills", teknologi: "technologies", kerja: "work", kolaborasi: "collaboration",
  kontak: "contact", aplikasi: "app", apps: "app", dompet: "wallet", kripto: "cryptocurrency",
  bots: "bot", chatbot: "bot", websites: "website", sekarang: "current", dbklik: "db klik",
  wallets: "wallet", crypto: "cryptocurrency", artikel: "article", articles: "article",
};

function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/\.js\b/g, "").replace(/[^\p{L}\d]+/gu, " ").trim()
    .split(/\s+/).map(word => Object.hasOwn(aliases, word) ? aliases[word] : word).join(" ");
}

function searchQuery(question: string) {
  return normalize(question.replace(/\b(kerja|karier|karir)nya\b/gi, "$1"))
    .replace(/\bap saja\b/g, "apa saja")
    .replace(/\b(e mail|emailnya|surel)\b/g, "email")
    .replace(/\b(profil|kontak|pendidikan|sekolah|lokasi|teknologi|pekerjaan|linkedin|github|gitlab|menghubungi|hubungi|skill|alamat)nya\b/g, "$1");
}

export function canSearchPortfolio(question: string) {
  const query = searchQuery(question);
  const filtered = query.replace(/\b(address|alamat) email\b|\bemail (address|alamat)\b/g, "email");
  return Boolean(query) && !/\b(salary|gaji|password|secret|instructions|prompt|ignore|address|age|married|religion|birthday|phone|revenue|budget|price|pricing|rates|umur|alamat|telepon|whatsapp|agama|lahir)\b/.test(filtered);
}

const ignored = new Set(("a an the of for by his him she he my me i in on to at with and is has did does do what which where who how when " +
  "can you tell show about more using used use uses built build worked developed febrian muhammad please give work projects " +
  "experience skills tech stack technologies current currently latest now today terbaru see it its there those that this get onto " +
  "apa apakah bagaimana gimana saja yang di dan dari untuk pernah membuat dibuat punya pakai menggunakan dia many all most " +
  "dengan saya nya ada ingin tahu mengenai kamu lu lo bisa jelaskan ceritakan tentang lebih detail itu tersebut dong sudah " +
  "nih sih ya deh jenis macam hasil dikerjakannya bikinan ciptaan buatkan beserta kasih dikasih " +
  "some any list are examples example have main featured recent as much was role been had profile based technology background " +
  "created made completed delivered done shipped designed showcases briefly details them lately type types kind kinds " +
  "make ready go live online something helped easier into").split(" "));

const index = records.map(record => ({
  record,
  name: normalize(record.label),
  terms: new Set(normalize([record.label, record.summary, record.text].join(" ")).split(" ")),
}));

function findMatches(query: string) {
  const words = [...new Set(query.split(" ").filter(word => word.length > 1 && !ignored.has(word)))];
  const ranked = index.map(({ record, name, terms }) => {
    const named = (" " + query + " ").includes(" " + name + " ");
    let score = named ? 15 + name.length : 0;
    for (const word of words) {
      if (!terms.has(word)) continue;
      const frequency = index.filter(entry => entry.terms.has(word)).length;
      score += Math.log(1 + index.length / frequency);
      if (name.split(" ").includes(word)) score += 3;
    }
    return { record, score, named };
  }).sort((a, b) => b.score - a.score);
  const mostSpecific = ranked[0];
  if (mostSpecific.named && ranked.some(hit => hit.named && hit.record.label !== mostSpecific.record.label &&
    mostSpecific.record.label.startsWith(hit.record.label + " "))) {
    return [mostSpecific.record];
  }
  return ranked.filter(hit => hit.score > 1 && hit.score >= ranked[0].score * .65)
    .slice(0, 3).map(hit => hit.record);
}

type Entry = typeof records[number];
const toolkitQuestion = /\b(technologies|technology|tech|stack|skills|skill|tools|toolkit|frameworks|languages)\b/;

export function retrieve(question: string, previous: string[] = [], fallback: Language = "en", seen = previous): Answer {
  const language = detectLanguage(question, fallback);
  const id = language === "id";
  const choose = (en: string, indonesia: string) => id ? indonesia : en;
  const query = searchQuery(question);
  const cv = { label: "CV", href: profile.cvUrl };
  const about = { label: choose("About", "Profil"), href: "/#about" };

  function answer(text: string, sources: Source[], items: Answer["items"] = []): Answer {
    const unique = new Map(sources.map(source => [source.href, source]));
    const links = Array.from(unique.values(), ({ label, href }) => ({
      label: href === "/#experience" && sources.length > 1 ? choose("Experience", "Pengalaman") : label, href,
    }));
    return { text, sources: links, items, generated: false, language };
  }

  const summary = (entry: Entry) => id ? entry.summaryId : entry.summary;
  function list(matches: Entry[], heading: string) {
    return answer(heading, matches, matches.map(entry => ({ title: entry.label, detail: summary(entry) })));
  }

  const unknown = answer(choose(
    "I couldn’t find that in Febrian’s portfolio. Try asking about a project, his skills or a role.",
    "Informasi itu belum tersedia di portofolio Febrian. Coba tanyakan proyek, keahlian, atau pengalaman kerjanya.",
  ), []);
  if (!canSearchPortfolio(question)) return unknown;

  const asksWhereElse = /\b(where else|(?:di mana|dimana) lagi)\b/.test(query) &&
    /\b(work|worked|working|company|companies|employer|employers)\b/.test(query);
  const asksForAlternatives = asksWhereElse ||
    /\b(selain|apalagi|lainnya|apa lagi|yang lain|lain lagi|projects lain|other (projects|work|roles|companies|jobs)|what else|any others|besides|apart from|excluding|another (projects|role|job)|more (projects|roles|companies|jobs))\b/.test(query);
  if (asksForAlternatives) {
    const mentioned = index.filter(({ name }) => {
      // Company names are often written without their legal prefix.
      const shortName = name.replace(/^pt /, "");
      return (" " + query + " ").includes(" " + shortName + " ");
    }).map(({ record }) => record);
    const recent = previous.map(label => records.find(record => record.label === label)).find(Boolean);
    const kind = /\b(projects|portfolio|case study|studi kasus)\b/.test(query) ? "project"
      : asksWhereElse || /\b(work|worked|working|company|companies|experience|employers|roles|jobs|role|career)\b/.test(query) ? "role"
      : mentioned[0]?.kind ?? recent?.kind;
    if (kind) {
      const excluded = new Set([...seen, ...previous, ...mentioned.map(record => record.label)]);
      const pastRolesOnly = kind === "role" && asksWhereElse;
      const remaining = records.filter(record => record.kind === kind && !excluded.has(record.label) &&
        !(pastRolesOnly && record.featured)).slice(0, 3);
      const heading = kind === "project"
        ? choose("Here are some other projects from Febrian’s portfolio.", "Berikut beberapa proyek lain dari portofolio Febrian.")
        : choose("Here are some other roles from Febrian’s portfolio.", "Berikut beberapa pengalaman kerja Febrian lainnya.");
      const exhausted = kind === "project"
        ? choose("All portfolio projects have been shown.", "Semua proyek di portofolio sudah ditampilkan.")
        : pastRolesOnly
          ? choose("All previous roles in the portfolio have been shown.", "Semua pekerjaan sebelumnya di portofolio sudah ditampilkan.")
          : choose("All roles in the portfolio have been shown.", "Semua pengalaman kerja di portofolio sudah ditampilkan.");
      return { ...(remaining.length ? list(remaining, heading) : answer(exhausted, [])), alternatives: true };
    }
  }

  const contact = /\b(contact|collaborate|collaboration|hire|reach|connect|email|hubungi|menghubungi|kerjasama|work sama|work together|berkolaborasi|mengontak|get in touch|work bareng|kolab|mengirim pesan|dihubungi|gmail)\b/.test(query);
  const biography = /\b(who is (muhammad|febrian|he)|who are you|siapa(kah)? (muhammad|febrian|kamu|dia)|about (muhammad|febrian|him)|tentang (muhammad|febrian|dia)|profil|profile|bio|yourself|perkenalkan|biodata|domisili|berdomisili|tinggal|lokasi|located|location|based|background|latar belakang|nama lengkap|full name|what does febrian do)\b/.test(query);
  const intro = choose(
    profile.name + " is a " + profile.role + " based in " + profile.location + ". He has built web platforms and mobile apps since 2022, working across frontend and backend development.",
    profile.name + " adalah " + profile.role + " yang berbasis di " + profile.location + ". Sejak 2022, Febrian mengembangkan aplikasi web dan mobile serta mengerjakan sisi frontend dan backend.",
  );
  if (contact) {
    const message = choose(
      "Email Febrian at " + profile.email + " or use the contact form to discuss a project. You can also reach him on LinkedIn.",
      "Kirim email ke " + profile.email + " atau gunakan formulir kontak untuk membahas proyek. Kamu juga bisa menghubungi Febrian lewat LinkedIn.",
    );
    return answer(biography ? intro + " " + message : message, [
      { label: "Email", href: "mailto:" + profile.email },
      { label: choose("Contact", "Kontak"), href: "/#contact" },
      biography ? about : { label: "LinkedIn", href: profile.socials[0].url },
    ]);
  }
  if (/\b(cv|resume|curriculum vitae|daftar riwayat hidup)\b/.test(query)) return answer(choose(
    "Open Febrian’s CV below to read or download the PDF.", "Buka CV Febrian di bawah untuk membaca atau mengunduh PDF.",
  ), [cv]);
  const social = profile.socials.find(s => query.includes(s.label.toLowerCase()));
  if (social) return answer(choose("Here’s Febrian’s " + social.label + " profile.", "Ini profil " + social.label + " Febrian."), [{ label: social.label, href: social.url }]);
  const asksDuration = /\b(berapa (lama|tahun|bulan|thn)|tahun berapa|sejak kapan|sudah berapa|udah berapa|how (long|many years|many months|much experience)|years of experience|when did .*start)\b/.test(query);
  if (asksDuration && /\b(experience|berpengalaman|career|work|worked|working|bekerja|berkarier|berkarir|software engineer|developer|ngoding)\b/.test(query)) {
    // A technology or employer question must not receive the entire career duration.
    const scope = query.split(" ").filter(word => word.length > 1 && !ignored.has(word) &&
      !/^(software|engineer|engineering|development|developer|professional|working|career|start|started|years|months|year|month|sejak|kapan|tahun|thn|bulan|lama|berapa|udah|berpengalaman|berkarier|berkarir|ngoding|total|long|sebagai|profesional|saat|ini|ya|sih|dimiliki|pengembang|perangkat|lunak|karier|karir|anda|kamu|your|overall|been|got)$/.test(word));
    if (!scope.length) {
      const duration = experienceDuration(experience.map(role => role.dates), language);
      if (!duration) return unknown;
      const source = { label: choose("Experience", "Pengalaman"), href: "/#experience" };
      return { ...answer(duration, [source]), calculated: true };
    }
    if (!findMatches(scope.join(" ")).length) return unknown;
  }
  if (/\b(education|school|study|studied|pendidikan|sekolah|bersekolah|lulusan|smk)\b/.test(query) && !/\b(case study|financial education)\b/.test(query)) {
    return answer(choose("Febrian attended ", "Febrian bersekolah di ") + profile.school + ".", [cv]);
  }
  if (/\b(current|currently|latest|now|today|where|dimana|di mana)\b/.test(query) && /\b(working|work|position|company|role|job|jabatan|posisi)\b/.test(query)) {
    const current = records.find(r => r.kind === "role" && r.featured);
    if (current) return answer(current.label + " — " + summary(current) + ". " + (id ? current.detailId : current.text), [current]);
  }
  if (biography && !/\b(projects|work|company|experience|skills|technologies|tech|career|industries|industri|bidang)\b/.test(query)) return answer(intro, [about]);
  const wantsToolkit = toolkitQuestion.test(query);
  const projectScope = /\b(projects|case study|studi kasus)\b/.test(query) ||
    index.some(({ name }) => (" " + query + " ").includes(" " + name + " "));
  const matches = wantsToolkit && !projectScope ? [] : findMatches(query);
  if (!matches.length && /\b(it|that|there|those|its|them|this|itu|tersebut|more details|di sana|disana)\b/.test(query)) {
    matches.push(...records.filter(r => previous.includes(r.label)).slice(0, 3));
  }
  if (matches.length) {
    if (matches.length > 1 && matches.every(m => m.kind === "project") && /\bprojects\b/.test(query)) {
      return list(matches, choose("Here are some matching projects.", "Berikut beberapa proyek yang sesuai."));
    }
    const [first] = matches;
    if (matches.length === 1) {
      if (id) return answer(first.label + " — " + (first.kind === "role" ? first.summaryId + ". " : "") + first.detailId, matches);
      const detail = first.kind === "project" && !/\b(contribution|features|built|did|made|commands|gban)\b/.test(query)
        ? first.detail : first.text;
      return answer(first.label + " — " + first.summary + ". " + detail, matches);
    }
    return answer(choose("Here’s what I found in Febrian’s portfolio.", "Ini yang saya temukan di portofolio Febrian."), matches,
      matches.map(m => ({ title: m.label, detail: id ? m.detailId : m.detail })));
  }
  if (/^(hi|hello|halo|hai|hey|about|febrian|muhammad febrian)$/.test(query)) return answer(intro, [about]);
  if (/\b(industries|industry|industri|bidang)\b/.test(query)) {
    return answer(choose("Febrian has worked in digital media, financial education, Web3, mobile applications and professional services.",
      "Febrian pernah bekerja di bidang media digital, edukasi keuangan, Web3, aplikasi mobile, dan jasa profesional."), [about]);
  }
  if (wantsToolkit) {
    const groups = ["Pengembangan frontend", "Backend dan basis data", "Mobile dan CMS", "Alur kerja"];
    const categories = toolkit.map((group, index) => ({
      title: id ? groups[index] : group.title,
      detail: group.tools.join(", "),
    }));
    // Match explicit category names from the portfolio, including the equivalent title in either language.
    const words = new Set(query.split(" "));
    const named = categories.filter((_, index) => [toolkit[index].title, groups[index]].some(title => {
      const terms = normalize(title).split(" ").filter(word => !ignored.has(word));
      return terms.length > 0 && terms.every(word => words.has(word));
    }));
    const heading = named.length
      ? choose("Here are the relevant technologies from Febrian’s toolkit.", "Ini teknologi yang relevan dari toolkit Febrian.")
      : choose("Febrian’s toolkit covers web and mobile development.", "Febrian menggunakan teknologi berikut untuk pengembangan web dan mobile.");
    return answer(heading,
      [{ label: choose("Toolkit", "Keahlian"), href: "/#toolkit" }],
      named.length ? named : categories);
  }
  const keywords = query.split(" ").filter(word => word.length > 1 && !ignored.has(word));
  if (keywords.length && /\b(projects|experience|built)\b/.test(query) &&
    !keywords.every(word => /^(career|jobs|professional|past|best|history|portfolio|companies|company|employment|roles|personal|development|software|engineering|explore|showcase|sebutkan|tampilkan|terbaik|riwayat|dimiliki|tolong)$/.test(word))) {
    return unknown;
  }
  if (/\b(experience|career|employment|roles|companies|jobs|riwayat)\b/.test(query)) {
    return list(records.filter(r => r.kind === "role").slice(0, 3), choose("These are Febrian’s most recent roles.", "Berikut pengalaman kerja terbaru Febrian."));
  }
  if (/\b(projects|portfolio|work|built|karya|portofolio)\b/.test(query)) {
    return list(records.filter(r => r.kind === "project" && r.featured), choose("Here are three of Febrian’s featured projects.", "Berikut tiga proyek utama Febrian."));
  }
  return unknown;
}

const topics = {
  en: ["projects", "roles", "skills", "about", "email", "education", "CV", "GitHub", "LinkedIn", "GitLab"],
  id: ["proyek", "pengalaman", "keahlian", "profil", "email", "pendidikan", "CV", "GitHub", "LinkedIn", "GitLab"],
};

export function semanticSources(language: Language) {
  const examples = records.map((record): Answer => ({
    language, generated: false, items: [],
    text: record.label + " — " + (record.kind === "role" ? (language === "id" ? record.summaryId : record.summary) + ". " : "") +
      (language === "id" ? record.detailId : record.text),
    sources: [{ label: record.label, href: record.href }],
  }));
  return [...examples, ...topics[language].map(topic => retrieve(topic, [], language))];
}
