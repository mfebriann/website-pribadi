import { projectDescriptions, roleDescriptions } from "./ask-id";
import { copy, experience, profile, toolkit } from "./portfolio";
import type { Project } from "./projects";

export const profileId = {
  ...profile,
  headline: "Saya membangun solusi yang berguna.",
  introduction: "Saya seorang Software Engineer di Jakarta. Sejak 2022, saya mengembangkan platform web, aplikasi mobile, dan produk digital untuk berbagai industri.",
  biography: [
    "Saya Muhammad Febrian, Software Engineer yang berbasis di Jakarta, Indonesia. Sejak 2022, saya mengubah ide menjadi produk digital.",
    "Saya pernah mengerjakan proyek di bidang media digital, edukasi keuangan, Web3, aplikasi mobile, dan jasa profesional. Setiap proyek membawa tantangan baru dan mengajarkan saya cara lain untuk melihat sebuah masalah.",
    "Saya menangani frontend dan backend, mulai dari membuat antarmuka responsif hingga menyusun logika aplikasi dan menghubungkan semua bagiannya.",
    "Bagian yang paling saya sukai adalah memahami masalah, menjajaki berbagai solusi, lalu mewujudkan ide menjadi sesuatu yang bisa digunakan orang.",
    "Bagi saya, menulis kode hanya sebagian dari prosesnya. Saya ingin membuat perangkat lunak yang berguna, mudah dirawat, dan dirancang dengan cermat.",
  ],
};

export const copyId: typeof copy = {
  about: { title: "Di balik kode.", statement: ["Beragam industri.", "Beragam tantangan.", "Satu cara berpikir."] },
  work: {
    title: ["Karya", "pilihan"],
    introduction: "Pilihan platform web, aplikasi mobile, dan produk digital yang saya kerjakan di berbagai industri. Peran saya mencakup pengembangan frontend, backend, dan platform konten.",
  },
  experience: {
    title: ["Jejak", "karier"],
    introduction: "Dari merancang antarmuka hingga membangun aplikasi secara menyeluruh, setiap peran membentuk cara saya mengembangkan perangkat lunak.",
    reflection: "Setiap peran memberi saya pelajaran yang berbeda. Sejak pertama kali membuat antarmuka hingga mengerjakan sistem fullstack dan aplikasi mobile, saya belajar memahami masalah, mengambil keputusan dengan cermat, dan terus memperbaiki cara kerja saya.",
  },
  toolkit: {
    title: ["Alat berganti.", "Prinsip", "tetap"],
    introduction: "Saya mulai dengan memahami kebutuhan dan batasan proyek, lalu memilih teknologi yang sesuai dengan produk, tim, dan pengguna.",
  },
  contact: {
    title: ["Mari", "berkarya"],
    introduction: "Punya ide, proyek, atau tantangan teknis? Ceritakan apa yang sedang Anda kerjakan. Mari kita cari cara untuk mewujudkannya bersama.",
    formTitle: "Mulai percakapan.",
    formIntroduction: "Ceritakan secara singkat proyek yang ingin Anda bangun.",
    privacy: "Saya menggunakan informasi ini untuk meninjau dan membalas pesan Anda. Situs ini tidak menyimpan pesan. Saat fitur pengiriman aktif, email dikirim melalui Resend.",
  },
};

const toolsId = [
  ["Pengembangan frontend", "Membuat antarmuka web yang responsif, interaktif, dan mudah dirawat."],
  ["Backend dan basis data", "Mengembangkan logika aplikasi, mengintegrasikan layanan, dan mengelola data."],
  ["Mobile dan CMS", "Membangun aplikasi lintas platform dan situs berbasis konten."],
  ["Alur kerja", "Mengelola versi kode dan proses rilis aplikasi."],
];

export const toolkitId = toolkit.map((item, index) => ({
  ...item, title: toolsId[index][0], introduction: toolsId[index][1],
}));

export const experienceId = experience.map(role => ({
  ...role,
  dates: role.dates.replace("Present", "sekarang").replaceAll("May", "Mei").replaceAll("Aug", "Agu"),
  context: role.context.replace("Contract", "Kontrak").replace("On-site", "Di kantor").replace("Remote", "Jarak jauh")
    .replace("Internship", "Magang").replace("Part-time", "Paruh waktu").replace("Full-time", "Penuh waktu")
    .replace("Freelance", "Lepas").replace("West Java", "Jawa Barat"),
  description: roleDescriptions[role.company].replace(/^Febrian /, "Saya "),
}));

const cases: Record<string, Pick<Project, "category" | "contribution" | "context" | "highlights">> = {
  "fyp-media": {
    category: "Platform media digital dan talenta",
    contribution: "Saya mengembangkan situs dengan Laravel, Tailwind CSS, dan Swiper.js, memadukan penerbitan artikel dan halaman khusus talenta.",
    highlights: ["Artikel", "Halaman talenta", "Tata letak responsif", "Penyajian konten interaktif"],
  },
  "youtz-media": {
    category: "Penerbitan digital dan otomasi redaksi",
    context: "Pembaca dapat menemukan artikel dari berbagai kategori. Tim redaksi juga memiliki alur internal untuk mengirim artikel.",
    contribution: "Saya mengembangkan situs responsif menggunakan Laravel, Tailwind CSS, dan Swiper.js. Tim kami juga membuat chatbot internal untuk membantu pengiriman dan penerbitan artikel.",
    highlights: ["Tata letak artikel responsif", "Penelusuran kategori", "Navigasi interaktif", "Chatbot untuk pengiriman artikel"],
  },
  "xrun-mobile": {
    category: "Aplikasi mobile dan dompet digital",
    context: "Proyek ini memperluas pengalaman saya mengembangkan aplikasi lintas platform di ekosistem XRUN.",
    contribution: "Saya mengembangkan aplikasi lintas platform dengan React Native, termasuk fitur dompet digital.",
    highlights: ["Antarmuka mobile", "Dompet digital untuk koin XRUN", "Integrasi dengan ekosistem XRUN"],
  },
  "david-wijaya": {
    category: "Profil pribadi dan edukasi keuangan",
    context: "Situs ini memudahkan pengunjung memahami keuangan dan menggunakan alat bantu praktis.",
    contribution: "Saya menggunakan Next.js dan Tailwind CSS untuk menyatukan profil, artikel, kalkulator keuangan, dan penilaian profil risiko.",
    highlights: ["Profil pribadi", "Penerbitan artikel", "Kalkulator keuangan", "Profil risiko", "Tata letak responsif"],
  },
  xrun: {
    category: "Profil perusahaan Web3",
    contribution: "Saya mengembangkan situs React.js yang menampilkan identitas dan teknologi XRUN dalam antarmuka responsif.",
    highlights: ["Profil perusahaan", "Identitas merek Web3", "Informasi produk"],
  },
  "harly-law": {
    category: "Situs firma hukum",
    contribution: "Saya menggunakan WordPress untuk menyusun profil firma, bidang praktik, dan informasi kontak agar mudah diakses.",
    highlights: ["Profil firma", "Layanan hukum", "Informasi kontak", "Tata letak responsif"],
  },
  "mars-law-firm": {
    category: "Platform layanan hukum",
    contribution: "Saya menggunakan Laravel dan Tailwind CSS untuk membuat antarmuka yang konsisten, jelas, dan mudah digunakan.",
    highlights: ["Bidang praktik", "Profil pengacara", "Artikel dan berita"],
  },
  "mcky-studio-labs": {
    category: "Profil studio gim",
    contribution: "Saya mengembangkan frontend berbasis komponen menggunakan React, TypeScript, dan Tailwind CSS.",
    highlights: ["Profil studio", "Frontend berbasis komponen", "Tata letak responsif"],
  },
  "pokemon-pokedek": {
    category: "Aplikasi web interaktif",
    contribution: "Saya membangun antarmuka untuk menelusuri Pokédex dan mencari Pokémon berdasarkan nama.",
    highlights: ["Penelusuran Pokémon", "Pencarian berdasarkan nama"],
  },
  "random-anime-quote": {
    category: "Aplikasi web interaktif",
    contribution: "Saya membuat antarmuka untuk mencari serial dan meminta kutipan acak dari anime pilihan pengguna.",
    highlights: ["Pencarian anime", "Kutipan acak"],
  },
  linktri: {
    category: "Halaman tautan pribadi",
    contribution: "Saya membuat halaman profil agar pengunjung dapat menemukan semua tautan pribadi saya di satu tempat.",
    highlights: ["Halaman profil", "Kumpulan tautan"],
  },
  "kumpulan-pertemanan-bot": {
    category: "Bot moderasi Telegram",
    context: "Saya membutuhkan cara untuk menerapkan keputusan moderasi ke lima grup sekaligus.",
    contribution: "Saya membuat bot Python untuk memblokir pengguna di semua grup sekaligus serta menambahkan perintah untuk membisukan dan memasukkan pengguna ke daftar blokir.",
    highlights: ["Blokir global dengan .gban", "Perintah .gmute dan .gblacklist lintas grup", "Deteksi akun bot saat anggota bergabung"],
  },
  "youtz-media-bot": {
    category: "Bot penerbitan Telegram",
    contribution: "Saya membuat bot agar tim dapat memulai unggahan ke Instagram menggunakan tautan naskah yang sudah disiapkan.",
    highlights: ["Masukan tautan Google Docs", "Pengunggahan artikel untuk Instagram"],
  },
};

export function projectId(project: Project): Project {
  const mobile = project.slug === "xrun-mobile";
  return {
    ...project, ...cases[project.slug], overview: projectDescriptions[project.slug],
    publicLink: project.publicLink && {
      href: project.publicLink.href,
      label: mobile ? "Lihat di Google Play" : "Buka " + project.title,
      note: mobile ? "Studi kasus ini membahas pengembangan terdahulu. Di Google Play, XRUN kini diperkenalkan sebagai aplikasi hadiah." : undefined,
    },
  };
}
