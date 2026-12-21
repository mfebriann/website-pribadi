import type { Language } from "./ask-language";

const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

function monthIndex(value: string) {
  const [month, year] = value.split(" ");
  const index = months.indexOf(month);
  return index >= 0 && /^\d{4}$/.test(year) ? Number(year) * 12 + index : NaN;
}

export function experienceDuration(dates: string[], language: Language, now = new Date()) {
  const jakarta = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta", year: "numeric", month: "short",
  });
  const current = monthIndex(jakarta.format(now));
  const covered = new Set<number>();
  for (const range of dates) {
    const [start, end = ""] = range.split("–");
    const first = monthIndex(start);
    // Include the listed end month of past roles, but only count elapsed months for ongoing work.
    const until = end === "Present" ? current : Math.min(current, monthIndex(end) + 1);
    for (let month = first; month < until; month++) covered.add(month);
  }
  if (!covered.size) return null;
  const earliest = Math.min(...covered);
  const since = new Intl.DateTimeFormat(language, {
    month: "long", year: "numeric", timeZone: "UTC",
  }).format(Date.UTC(Math.floor(earliest / 12), earliest % 12));
  const years = Math.floor(covered.size / 12);
  const remainder = covered.size % 12;
  const id = language === "id";
  const parts = [];
  if (years) parts.push(id ? years + " tahun" : years + (years === 1 ? " year" : " years"));
  if (remainder) parts.push(id ? remainder + " bulan" : remainder + (remainder === 1 ? " month" : " months"));
  const duration = parts.join(id ? " " : " and ");
  return id
    ? "Febrian punya sekitar " + duration + " pengalaman kerja di bidang pengembangan perangkat lunak sejak " + since + "."
    : "Febrian has about " + duration + " of software development experience, starting in " + since + ".";
}
