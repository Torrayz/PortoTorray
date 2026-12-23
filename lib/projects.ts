export type ProjectCategory = "Commerce" | "Editorial" | "Platform" | "Creative" | "Data" | "Productivity" | "AI Integration";

export type Project = {
  slug: string;
  name: string;
  headline: string;
  summary: string;
  category: ProjectCategory;
  year: string;
  stack: string[];
  repo: string;
  live?: string;
  objective: string;
  contribution: string;
  highlights: string[];
  nextSteps: string[];
};

export const projects: Project[] = [
  {
    slug: "stryde",
    name: "STRYDE",
    headline: "Sebuah toko sepatu dengan pengalaman belanja modern.",
    summary: "Eksplorasi platform e-commerce sepatu: katalog, detail produk, keranjang, checkout, dan dashboard admin.",
    category: "Commerce", year: "2026", stack: ["Next.js", "TypeScript", "Supabase", "Tailwind"],
    repo: "https://github.com/Torrayz/tokosepatu",
    objective: "Mencoba merancang pengalaman belanja yang terasa premium tetapi tetap mudah digunakan di perangkat mobile.",
    contribution: "Eksplorasi struktur storefront, halaman produk, keranjang, akun, dan alur dashboard admin dalam satu aplikasi.",
    highlights: ["Katalog dan halaman detail produk", "Checkout dan riwayat pemesanan", "Dashboard admin dan pengelolaan produk", "Penerapan Supabase Auth dan PostgreSQL"],
    nextSteps: ["Audit checkout end-to-end", "Pengujian stok dan otorisasi", "Optimasi gambar dan performa mobile"]
  },
  {
    slug: "madura-store",
    name: "Madura Store",
    headline: "Mengangkat resep Madura menjadi pengalaman digital.",
    summary: "Website eksplorasi resep khas Madura dengan pencarian, koleksi favorit, dan sumber data Supabase.",
    category: "Creative", year: "2026", stack: ["Vite", "JavaScript", "Supabase", "CSS"],
    repo: "https://github.com/Torrayz/Torrayz.github.io", live: "https://madura-store-xi.vercel.app",
    objective: "Membuat katalog resep yang memberi ruang bagi identitas kuliner daerah dan lebih mudah dieksplorasi.",
    contribution: "Merancang halaman discovery, daftar resep, fitur favorit lokal, dan integrasi data resep yang dipublikasikan.",
    highlights: ["Katalog resep berbasis database", "Pencarian dan navigasi resep", "Favorit serta daftar belanja lokal", "Tampilan responsif untuk perangkat mobile"],
    nextSteps: ["Perluasan data resep terverifikasi", "Pengujian admin dan aksesibilitas", "Optimasi visual mobile"]
  },
  {
    slug: "newshub",
    name: "NewsHub",
    headline: "Ruang redaksi digital untuk ide dan tulisan.",
    summary: "Eksperimen CMS artikel dengan alur draft, publikasi, autentikasi editor, dan pengelolaan konten.",
    category: "Editorial", year: "2026", stack: ["React", "Vite", "Supabase", "PostgreSQL"],
    repo: "https://github.com/Torrayz/pemprograman2_13nov", live: "https://newshub-torray.vercel.app",
    objective: "Membawa latihan PHP/MySQL menjadi studio editorial berbasis React yang lebih mudah di-hosting.",
    contribution: "Membangun ulang antarmuka editorial dan menghubungkannya dengan artikel, autentikasi, serta izin berbasis role.",
    highlights: ["Studio penulisan dan pengeditan artikel", "Status draft dan publikasi", "Akses berbasis role melalui RLS", "Migrasi struktur data ke PostgreSQL"],
    nextSteps: ["Pengujian editor multi-akun", "Validasi publikasi end-to-end", "Penyempurnaan editor rich text"]
  },
  {
    slug: "mister-komputer",
    name: "Mister Komputer",
    headline: "Belajar keterampilan digital dalam satu platform.",
    summary: "Prototipe kursus digital dengan katalog, pendaftaran, akun pengguna, dan simulasi review pembayaran.",
    category: "Platform", year: "2026", stack: ["React", "Vite", "Supabase", "PostgreSQL"],
    repo: "https://github.com/Torrayz/pemprograman2_21des", live: "https://mister-komputer-torray.vercel.app",
    objective: "Menyederhanakan sistem kursus lama menjadi aplikasi modern dengan akses akun dan katalog yang mudah dicari.",
    contribution: "Migrasi tampilan dari PHP menjadi React serta pemisahan hak akses, data kursus, dan proses pembayaran demo.",
    highlights: ["Katalog kursus dan informasi program", "Pendaftaran per akun", "Dashboard pengelolaan kursus", "Alur pembayaran simulasi yang tidak otomatis lunas"],
    nextSteps: ["Pengujian pembayaran simulasi", "Validasi peran admin", "Penyempurnaan pengalaman belajar"]
  },
  {
    slug: "torray-student",
    name: "Torray Student",
    headline: "Ruang kerja akademik yang lebih teratur.",
    summary: "Manajemen data mahasiswa dan perencana tugas akademik dengan autentikasi dan penyimpanan privat.",
    category: "Productivity", year: "2026", stack: ["Vite", "JavaScript", "Supabase", "Auth"],
    repo: "https://github.com/Torrayz/Torrayweb", live: "https://torray-student.vercel.app",
    objective: "Mengubah latihan CRUD mahasiswa menjadi workspace pribadi yang lebih mudah digunakan.",
    contribution: "Dashboard mahasiswa, profil, form CRUD, filter, ekspor CSV, dan kartu perencanaan tugas demo.",
    highlights: ["CRUD data mahasiswa", "Profil akademik dan daftar tugas", "Ekspor CSV", "RLS per akun pengguna"],
    nextSteps: ["CRUD tugas secara menyeluruh", "Pengingat tenggat", "Pengujian privasi antar akun"]
  },
  {
    slug: "blooming-garden",
    name: "Blooming Garden",
    headline: "Eksperimen gerak dan interaksi berbasis CSS.",
    summary: "Taman bunga animatif dengan motion yang dapat dijeda serta pengalaman yang lebih ramah perangkat mobile.",
    category: "Creative", year: "2026", stack: ["HTML", "CSS", "JavaScript"],
    repo: "https://github.com/Torrayz/bunga",
    objective: "Mempelajari bagaimana motion dan komposisi visual bisa membentuk pengalaman digital yang sederhana tetapi ekspresif.",
    contribution: "Pemulihan animasi, kontrol jeda/lanjut, dan penyesuaian preferensi gerak sistem.",
    highlights: ["CSS flower motion", "Kontrol pause dan resume", "Dukungan prefers-reduced-motion", "Tampilan mobile yang diperbarui"],
    nextSteps: ["Visual QA lintas browser", "Optimasi performa animasi", "Eksperimen theme variants"]
  }
];

export const idxScreener: Project = {
  slug:'idx-screener', name:'IDX Screener Pro',
  headline:'Membuat penyaringan data pasar menjadi lebih terstruktur.',
  summary:'Eksperimen frontend Vite dan API Python untuk menampilkan dan menganalisis informasi saham IDX.',
  category:'Data',year:'2026',stack:['Vite','Python','FastAPI'],
  repo:'https://github.com/Torrayz/screnidx',
  objective:'Menyederhanakan eksplorasi data dan kriteria pencarian saham di dalam antarmuka yang fokus.',
  contribution:'Eksperimen pemisahan frontend dan layanan API untuk memproses serta menampilkan informasi penyaringan.',
  highlights:['Antarmuka screening responsif','Pemisahan frontend dan backend API','Filter eksplorasi data','Fokus pada keterbacaan data'],
  nextSteps:['Validasi sumber dan ketepatan data','Pengujian performa dan caching','Audit reliabilitas API']
};
export const agentRouter: Project = {
  slug: 'opencode-agentrouter',
  name: 'OpenCode + AgentRouter',
  headline: 'Bagaimana cara menghubungkan OpenCode ke AgentRouter tanpa kehilangan konteks percakapan?',
  summary: 'Saya membuat proxy lokal agar pengguna OpenCode bisa membaca jawaban model AI tanpa menunggu seluruh respons selesai.',
  category: 'AI Integration',
  year: '2026',
  stack: ['Node.js', 'Responses API', 'PowerShell'],
  repo: 'https://github.com/Torrayz/opencode-agentrouter',
  objective: 'Saat memakai agen coding, satu percakapan bisa memuat teks, gambar, dan hasil pemanggilan alat. Tantangannya adalah menyesuaikan format pesan untuk API model tanpa kehilangan konteks tersebut.',
  contribution: 'Saya membuat proxy Node.js yang menyusun teks percakapan menjadi transkrip. Gambar dan hasil pemanggilan alat tetap dikirim terpisah. Proxy meneruskan balasan ke OpenCode begitu tiap bagian diterima.',
  highlights: [
    'Skrip PowerShell untuk konfigurasi dan startup saat login Windows',
    'Pemeriksaan koneksi lokal tanpa mengirim permintaan ke model',
    'Pengujian streaming, penolakan akses, dan kegagalan koneksi dengan server simulasi',
  ],
  nextSteps: [
    'Uji startup setelah keluar dan masuk kembali ke Windows',
    'Periksa pemanggilan alat dalam sesi OpenCode di Windows',
    'Uji pemulihan layanan jika proses proxy berhenti',
  ],
};
projects.push(idxScreener, agentRouter);

/** Each project brings its own colour and a real capture. The site around them stays neutral. */
export type Look = { field: string; ink: string; image?: { src: string; width: number; height: number; alt: string } };
const shot = (slug: string, height: number, alt: string) => ({ src: `/work/${slug}.webp`, width: 1920, height, alt });
export const looks: Record<string, Look> = {
  stryde: { field: '#d2f01c', ink: '#111212', image: { src: '/work/stryde.webp', width: 840, height: 432, alt: 'Sepatu lari hitam dan kuning dari katalog STRYDE' } },
  newshub: { field: '#d3dfc0', ink: '#111212', image: shot('newshub', 1067, 'Halaman depan NewsHub dengan artikel pilihan') },
  'madura-store': { field: '#a93c2a', ink: '#ffffff', image: shot('madura-store', 1067, 'Halaman depan Madura Store dengan resep nasi goreng') },
  'idx-screener': { field: '#2352dc', ink: '#ffffff', image: { ...shot('idx-screener', 1063, 'Grafik harga BBCA dan daftar pantauan di IDX Screener Pro'), width: 1910 } },
  'mister-komputer': { field: '#f0b250', ink: '#111212', image: shot('mister-komputer', 747, 'Halaman depan Mister Komputer') },
  'torray-student': { field: '#c9cefa', ink: '#111212', image: shot('torray-student', 1067, 'Halaman masuk Torray Student') },
  'blooming-garden': { field: '#030d0d', ink: '#ffffff', image: shot('blooming-garden', 1067, 'Bunga berwarna toska yang digambar dengan CSS') },
  'opencode-agentrouter': { field: '#111212', ink: '#ffffff' },
};
export const getLook = (slug: string): Look => looks[slug] ?? { field: '#111212', ink: '#ffffff' };
export function getProject(slug:string){return projects.find(p=>p.slug===slug)};
