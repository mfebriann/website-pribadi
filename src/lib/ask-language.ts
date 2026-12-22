export type Language = "en" | "id";

const indonesian = new Set((
  "apa apakah siapa siapakah dimana mana bagaimana kapan berapa mengapa kenapa bisa boleh tolong mau ingin aku saya kamu " +
  "dia tentang ceritakan jelaskan kasih tahu lihat tampilkan sebutkan punya buat bikin dibuat pernah ada saat itu ini " +
  "di yang dari ke dengan dan untuk saja dong ya kah juga lagi pakai menggunakan dipakai kerjakan dikerjakan pernah " +
  "kontak hubungi menghubungi kolaborasi kerja sama alamat surel kirim caranya cara gimana kalo lewat " +
  "profil latar belakang pendidikan sekolah pengalaman domisili berdomisili tinggal lokasi sekarang bekerja karier karir " +
  "keahlian kemampuan teknologi proyek projek aplikasi portofolio bahasa pemrograman halo hai terima kasih gaji umur " +
  "perusahaan jabatan posisi bidang selama sejak lulusan riwayat karyanya perkenalkan kenalan " +
  "nama lengkap berikan ringkasan terbaru jelasin dikontak biodata udah udh sudah lama tahun bulan berpengalaman " +
  "aja ngerjain dikerjain mengerjakan digarap garap bangun membangun nih sih deh bareng kolab magang selain apalagi lainnya"
).split(" "));

const english = new Set((
  "what who where when how why which tell about show give does did can could would any is are has have was his he " +
  "the me i to my you your for in and with from it at on of background contact reach hire collaborate address " +
  "profile location education school experience skills technologies projects project career work current hello hi thanks"
).split(" "));

export function detectLanguage(text: string, fallback: Language = "en"): Language {
  const lower = text.toLowerCase();
  if (/\b(bahasa indonesia|in indonesian)\b/.test(lower)) return "id";
  if (/\b(in english|bahasa inggris)\b/.test(lower)) return "en";
  let score = 0;
  for (const word of lower.match(/[a-z]+/g) ?? []) {
    if (indonesian.has(word) || word.endsWith("nya")) score++;
    if (english.has(word)) score--;
  }
  if (score === 0) return fallback;
  return score > 0 ? "id" : "en";
}
