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
  /** One entry per layer of the 3D application on the home page, top to bottom. */
  expertise: [
    {
      title: 'Aplikasi web',
      heading: 'Tampilan yang dipakai pelangganmu',
      summary: 'Toko online, ruang redaksi, atau dashboard dengan login untuk tiap peran. Nyaman dipakai di laptop maupun HP.',
      logos: ['nextjs', 'react', 'typescript', 'php'],
      also: 'Tailwind CSS, Laravel',
    },
    {
      title: 'Fitur AI',
      heading: 'AI yang mengerjakan tugas yang jelas',
      summary: 'Saya menghubungkan aplikasimu ke model bahasa, mengatur alur kerja agennya, dan mengarahkan permintaan ke model yang sesuai.',
      logos: ['python', 'nodejs'],
      also: 'LLM API, FastAPI, Random Forest',
    },
    {
      title: 'Backend dan data',
      heading: 'Data yang rapi dan terjaga',
      summary: 'Saya merancang database dan API-nya. Tiap pengguna hanya bisa membuka data yang menjadi haknya.',
      logos: ['postgresql', 'supabase', 'go'],
      also: 'Express, MySQL, SQL Server',
    },
    {
      title: 'Server dan otomatisasi',
      heading: 'Server yang menjalankan semuanya',
      summary: 'Saya menyiapkan server Linux, mengemas aplikasi dalam container, dan membuat pekerjaan rutin berjalan otomatis.',
      logos: ['docker', 'archlinux', 'github'],
      also: 'Nginx, PowerShell, GitHub Actions',
    },
  ],
  process: [
    { title: 'Petakan alur data', detail: 'Saya mulai dari data yang masuk, siapa yang memakainya, dan bagian mana yang memang terbantu oleh AI.' },
    { title: 'Tentukan batas AI', detail: 'Model bahasa dipakai untuk tugas yang cocok. Hak akses dan validasi data tetap diatur di backend.' },
    { title: 'Buat prototipe', detail: 'Kamu bisa mencoba versi awalnya lebih dulu. Saya pakai asisten coding untuk mencoba ide, lalu meninjau kodenya.' },
    { title: 'Uji sebelum rilis', detail: 'Saya periksa hasilnya saat data tidak lengkap dan saat API menolak permintaan atau terputus di tengah proses.' },
  ],
  certificates: [
    { name: 'TOEFL', detail: 'Kemampuan bahasa Inggris' },
    { name: 'BNSP', detail: 'Kompetensi profesi' },
    { name: 'Pemrograman', detail: 'Pelatihan teknis' },
  ],
} as const;
