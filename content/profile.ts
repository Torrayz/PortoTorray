/** The owner supplied these details. Do not invent tenure, grades, awards or document proofs. */
export const roleLines = ['Full-Stack &', 'AI Application', 'Engineer'] as const;

export const profile = {
  name: 'Tri Puji Antoro',
  nickname: 'Torrayz',
  location: 'Tangerang, Banten, Indonesia',
  github: 'https://github.com/Torrayz',
  avatar: 'https://avatars.githubusercontent.com/u/152534285?v=4',
  role: roleLines.join(' '),
  headline: 'Saya membangun aplikasi web dan mengintegrasikan model bahasa besar (LLM) lewat API. Salah satu proyek saya menghubungkan OpenCode ke AgentRouter.',
  companyRole: 'Co-Founder & Tech Lead',
  company: 'CV. Prabaswara Gandar Prima',
  education: 'S1 Teknik Informatika, Universitas Pamulang (UNPAM)',
  expertise: [
    {
      title: 'AI Applications & LLMs',
      summary: 'Menghubungkan agen AI ke API model bahasa dan menangani respons yang masuk secara bertahap.',
      stack: 'LLM APIs, Node.js, Python, FastAPI, Random Forest',
      icon: 'cpu',
    },
    {
      title: 'Full-Stack & Mobile',
      summary: 'Membangun aplikasi web dan mobile, dari katalog produk sampai dashboard admin.',
      stack: 'Next.js, React, TypeScript, React Native (Expo), PHP',
      icon: 'code',
    },
    {
      title: 'Backend & Data',
      summary: 'Merancang skema database, API, dan hak akses sesuai peran pengguna.',
      stack: 'Node.js, Express, Go, PostgreSQL, SQL Server, MySQL, SQLite',
      icon: 'database',
    },
    {
      title: 'DevOps & Linux',
      summary: 'Menyiapkan server Linux dan mengatur layanan lokal agar berjalan otomatis saat login.',
      stack: 'Arch Linux, Hyprland, Docker, Nginx, PowerShell',
      icon: 'terminal',
    },
  ],
  certificates:[
    {name:'TOEFL',status:'Evidence pending'},
    {name:'BNSP',status:'Evidence pending'},
    {name:'Programming',status:'Evidence pending'}
  ]
} as const;
