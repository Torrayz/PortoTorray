/** Facts follow github.com/Torrayz/Torrayz. Do not invent tenure, grades, awards or document proofs. */
export const profile = {
  name: 'Tri Puji Antoro',
  nickname: 'Torrayz',
  location: 'Tangerang, Banten, Indonesia',
  github: 'https://github.com/Torrayz',
  avatar: 'https://avatars.githubusercontent.com/u/152534285?v=4',
  role: 'Full-Stack & AI Application Engineer',
  headline: 'Saya membangun aplikasi web dan fitur AI, dari tampilan yang dipakai pelanggan sampai server yang menjalankannya.',
  companyRole: 'Komisaris',
  company: 'CV. Prabaswara Gandar Prima',
  partner: 'Syahri Muladiyanto',
  education: 'S1 Teknik Informatika, Universitas Pamulang (UNPAM)',
  /** Shown on /about. Add years only when they are certain. */
  experience: [
    { role: 'Komisaris', place: 'CV. Prabaswara Gandar Prima', detail: 'Perusahaan ini saya bangun bersama saudara saya, Syahri Muladiyanto, yang menjabat Direktur. Platform webnya saya yang mengerjakan.' },
    { role: 'Developer mandiri', place: 'Proyek pribadi', detail: 'Saya merancang dan mengerjakan aplikasi web, integrasi AI, dan eksperimen dari awal sampai bisa dipakai. Kodenya terbuka di GitHub.' },
    { role: 'Mahasiswa S1 Teknik Informatika', place: 'Universitas Pamulang', detail: 'Masih saya tempuh sekarang, sambil meneliti machine learning terapan untuk skripsi.' },
  ],
  /** One entry per glass letter on the home page: O, A, Y and Z. Everything under `does` can be seen in a project or on GitHub. */
  expertise: [
    {
      id: 'aplikasi-web',
      title: 'Aplikasi web',
      summary: 'Toko online, ruang redaksi, atau dashboard dengan login untuk tiap peran. Nyaman dipakai di laptop maupun HP.',
      does: [
        'Toko online dari katalog sampai pesanan selesai',
        'Dashboard dan ruang redaksi dengan peran editor dan admin',
        'Satu tampilan untuk web dan aplikasi Android',
      ],
      tools: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    },
    {
      id: 'fitur-ai',
      title: 'Fitur AI',
      summary: 'Saya menghubungkan aplikasimu ke model bahasa, mengatur alur kerja agennya, dan mengarahkan permintaan ke model yang sesuai.',
      does: [
        'Sambungan ke model bahasa yang jawabannya mengalir langsung',
        'Percakapan agen yang memuat teks, gambar, dan hasil alat',
        'Machine learning terapan, sekarang saya teliti untuk skripsi',
      ],
      tools: ['Python', 'FastAPI', 'LLM API', 'Random Forest'],
    },
    {
      id: 'backend-data',
      title: 'Backend dan data',
      summary: 'Saya merancang database dan API-nya. Tiap pengguna hanya bisa membuka data yang menjadi haknya.',
      does: [
        'Skema PostgreSQL dengan aturan akses untuk tiap akun',
        'API Python dan Node.js, lengkap dengan cache dan batas permintaan',
        'Stok yang tidak bisa minus dan pesanan yang tidak pernah kosong',
      ],
      tools: ['PostgreSQL', 'Supabase', 'Node.js', 'Go', 'Laravel'],
    },
    {
      id: 'server-otomatisasi',
      title: 'Server dan otomatisasi',
      summary: 'Saya menyiapkan server Linux, mengemas aplikasi dalam container, dan membuat pekerjaan rutin berjalan otomatis.',
      does: [
        'Aplikasi dalam container Docker, disajikan lewat Nginx',
        'Pengujian dan rilis otomatis lewat GitHub Actions',
        'Lingkungan Linux yang bisa dipasang ulang dengan hasil sama',
      ],
      tools: ['Docker', 'Nginx', 'Arch Linux', 'PowerShell', 'GitHub Actions'],
    },
  ],
  /** `stops` is what I hold back at that stage. */
  process: [
    { at: 'Petakan alur data', does: 'Saya mulai dari data yang masuk, siapa yang memakainya, dan bagian mana yang memang terbantu oleh AI.' },
    { at: 'Tentukan batas AI', does: 'Model bahasa dipakai untuk tugas yang cocok untuknya.', stops: 'Hak akses dan validasi data tetap diatur di backend, bukan oleh AI' },
    { at: 'Buat prototipe', does: 'Kamu bisa mencoba versi awalnya lebih dulu. Saya pakai asisten coding untuk mencoba ide.', stops: 'Kode dari asisten saya tinjau dulu sebelum dipakai' },
    { at: 'Uji sebelum rilis', does: 'Saya periksa hasilnya dalam keadaan yang tidak ideal, bukan hanya saat semuanya lancar.', stops: 'Data yang tidak lengkap dan API yang terputus diuji lebih dulu' },
  ],
  certificates: [
    { name: 'TOEFL', detail: 'Kemampuan bahasa Inggris' },
    { name: 'BNSP', detail: 'Kompetensi profesi' },
    { name: 'Pemrograman', detail: 'Pelatihan teknis' },
  ],
} as const;

/** What a recruiter or client looks for first. Shown in the navigation, on the home page and on /about. */
export const facts = [
  { name: 'Peran', value: profile.role },
  { name: 'Perusahaan', value: `${profile.companyRole}, ${profile.company}` },
  { name: 'Pendidikan', value: profile.education },
  { name: 'Lokasi', value: profile.location },
] as const;
