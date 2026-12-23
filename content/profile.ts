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
  /** One entry per glass letter on the home page: O, A, Y and Z. `optics` says what that letter does with the light. */
  expertise: [
    {
      title: 'Aplikasi web',
      heading: 'Tampilan yang dipakai pelangganmu',
      summary: 'Toko online, ruang redaksi, atau dashboard dengan login untuk tiap peran. Nyaman dipakai di laptop maupun HP.',
      optics: 'Huruf O bekerja sebagai lensa: semua cahaya bertemu di satu titik, seperti halaman yang tahu tujuannya.',
      tools: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    },
    {
      title: 'Fitur AI',
      heading: 'AI yang mengerjakan tugas yang jelas',
      summary: 'Saya menghubungkan aplikasimu ke model bahasa, mengatur alur kerja agennya, dan mengarahkan permintaan ke model yang sesuai.',
      optics: 'Huruf A bekerja sebagai prisma: satu permintaan masuk, lalu diurai ke jalur yang tepat.',
      tools: ['Python', 'FastAPI', 'LLM API', 'Random Forest'],
    },
    {
      title: 'Backend dan data',
      heading: 'Data yang rapi dan terjaga',
      summary: 'Saya merancang database dan API-nya. Tiap pengguna hanya bisa membuka data yang menjadi haknya.',
      optics: 'Huruf Y membagi cahaya ke dua arah: tiap orang sampai ke datanya sendiri.',
      tools: ['PostgreSQL', 'Supabase', 'Node.js', 'Go', 'Laravel'],
    },
    {
      title: 'Server dan otomatisasi',
      heading: 'Server yang menjalankan semuanya',
      summary: 'Saya menyiapkan server Linux, mengemas aplikasi dalam container, dan membuat pekerjaan rutin berjalan otomatis.',
      optics: 'Huruf Z memantulkan cahaya berkali-kali: pekerjaan rutin terus jalan tanpa disentuh.',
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
