/**
 * All project content lives here. To add a project, copy one entry, change the text and put a screenshot in `public/work`.
 * Everything else follows: its light on the floor comes from the screenshot, its spectrum from `stack`,
 * and the diagram on its page from `path`. Without an image the spectrum takes the place of the screenshot.
 * Every project gets the same space. The order below is the order on the site.
 */
export type Shot = { src: string; width: number; height: number; alt: string; note?: string };

/** One place a request passes through. `stops` says what is turned away there. */
export type Step = { at: string; does: string; stops?: string };

export type Project = {
  slug: string;
  name: string;
  headline: string;
  summary: string;
  category: string;
  year: string;
  stack: string[];
  repo: string;
  live?: string;
  image?: Shot;
  detail?: Shot;
  problem: string;
  solution: string;
  path: { title: string; steps: Step[] };
  decisions: { title: string; detail: string }[];
  contribution: string;
  status: string;
  next: string[];
};

const shot = (file: string, width: number, height: number, alt: string, note?: string): Shot => ({ src: `/work/${file}.webp`, width, height, alt, note });

export const projects: Project[] = [
  {
    slug: 'stryde',
    name: 'STRYDE',
    headline: 'Toko sepatu yang menghitung stok per ukuran.',
    summary: 'Toko online dari katalog sampai pesanan selesai, lengkap dengan ruang admin untuk memeriksa pembayaran.',
    category: 'Toko online',
    year: '2026',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase', 'PostgreSQL'],
    repo: 'https://github.com/Torrayz/tokosepatu',
    image: shot('stryde', 1920, 1035, 'Halaman depan STRYDE dengan sepatu lari hitam dan kuning'),
    detail: shot('stryde-pesanan', 1600, 815, 'Halaman pesanan STRYDE dengan lima tahap status dan ringkasan pembayaran', 'Halaman pesanan dengan data contoh. Pembeli melihat tahap pesanannya di sini.'),
    problem: 'Sepatu dijual per ukuran, jadi stoknya juga harus dihitung per ukuran. Pembayaran lewat transfer pun masih perlu diperiksa orang sebelum barang dikirim.',
    solution: 'Semua keputusan penting terjadi di server. Pesanan baru dibuat setelah pembeli login dan stok tiap ukuran cukup. Bukti transfer diunggah ke pesanan itu, lalu admin yang memastikan uangnya masuk.',
    path: {
      title: 'Perjalanan satu pesanan',
      steps: [
        { at: 'Login', does: 'Middleware memeriksa sesi sebelum keranjang dan checkout terbuka.', stops: 'Belum masuk, diarahkan ke halaman login' },
        { at: 'Stok', does: 'Server mencocokkan jumlah pesanan dengan stok ukuran yang dipilih.', stops: 'Stok kurang, pesanan tidak dibuat' },
        { at: 'Pesanan', does: 'Nama, harga, dan gambar produk disalin ke pesanan, lalu stok dikurangi.' },
        { at: 'Bukti transfer', does: 'Admin memeriksa bukti yang diunggah pembeli.', stops: 'Bukti ditolak, pembeli bisa mengunggah lagi' },
        { at: 'Pengiriman', does: 'Status dan nomor resi terlihat di halaman pesanan.' },
      ],
    },
    decisions: [
      { title: 'Harga ikut tersimpan di pesanan', detail: 'Kalau harga produk berubah besok, riwayat pesanan lama tetap menampilkan harga saat dibeli.' },
      { title: 'Stok tidak bisa minus', detail: 'Fungsi di database hanya mengurangi stok kalau jumlahnya masih cukup.' },
      { title: 'Tidak ada pesanan kosong', detail: 'Kalau isi pesanan gagal disimpan, pesanannya ikut dihapus.' },
      { title: 'Halaman admin mengikuti peran', detail: 'Alamat /admin baru terbuka setelah peran akun dicek di database.' },
    ],
    contribution: 'Tampilan toko, skema database dan aturan aksesnya, alur checkout, serta ruang admin.',
    status: 'Kodenya terbuka di GitHub. Belum ada alamat publiknya.',
    next: ['Audit checkout dari awal sampai akhir', 'Uji stok dan hak akses', 'Ringankan gambar untuk HP'],
  },
  {
    slug: 'madura-store',
    name: 'Madura Store',
    headline: 'Buku resep yang tetap terisi saat database tidak menjawab.',
    summary: 'Kumpulan resep Nusantara dengan favorit, daftar belanja, dan ide masak dari bahan yang ada di dapur.',
    category: 'Resep',
    year: '2026',
    stack: ['Vite', 'JavaScript', 'CSS', 'Supabase', 'GitHub Actions'],
    repo: 'https://github.com/Torrayz/Torrayz.github.io',
    live: 'https://madura-store-xi.vercel.app',
    image: shot('madura-store', 1920, 1147, 'Halaman depan Madura Store dengan foto nasi goreng'),
    detail: shot('madura-store-bahan', 1600, 764, 'Pencari resep berdasarkan bahan: telur, nasi, dan bawang putih', 'Pencari bahan. Tulis isi dapurmu, resep yang paling cocok muncul lebih dulu.'),
    problem: 'Saya ingin katalog resep yang memberi ruang bagi masakan daerah dan tetap bisa dipakai saat sumber datanya sedang tidak tersedia.',
    solution: 'Enam resep ikut di dalam aplikasi, jadi halaman langsung terisi. Resep terbitan dari Supabase diperiksa dulu, lalu digabungkan ke daftar yang sudah tampil.',
    path: {
      title: 'Perjalanan resep ke layar',
      steps: [
        { at: 'Resep bawaan', does: 'Enam resep langsung tampil tanpa menunggu jaringan.' },
        { at: 'Supabase', does: 'Resep yang sudah terbit diambil di belakang layar.', stops: 'Lewat 8 detik, resep bawaan yang dipakai' },
        { at: 'Pemeriksaan', does: 'Bentuk setiap resep dicek satu per satu.', stops: 'Data yang tidak lengkap dilewati' },
        { at: 'Penggabungan', does: 'Resep dengan alamat yang sama tidak muncul dua kali.' },
        { at: 'Layar', does: 'Teksnya ditampilkan sebagai teks biasa, bukan kode.' },
      ],
    },
    decisions: [
      { title: 'Favorit tanpa akun', detail: 'Favorit, daftar belanja, dan progres memasak disimpan di browser dan ikut berubah di tab lain.' },
      { title: 'Urutan yang masuk akal', detail: 'Pencari bahan mengurutkan resep dari bahan yang paling banyak cocok, lalu dari waktu masak tersingkat.' },
      { title: 'Setiap resep punya alamat', detail: 'Satu resep bisa langsung dibagikan lewat tautannya.' },
    ],
    contribution: 'Halaman resep, pencari bahan, penyimpanan lokal, dan sambungan ke data resep.',
    status: 'Sudah bisa dibuka publik. Kodenya diuji otomatis setiap ada perubahan.',
    next: ['Tambah resep yang sudah dicek', 'Uji ruang admin dan aksesibilitas', 'Rapikan tampilan HP'],
  },
  {
    slug: 'newshub',
    name: 'NewsHub',
    headline: 'Ruang redaksi dengan draf, penerbitan, dan peran editor.',
    summary: 'Tempat menulis dan menerbitkan artikel. Pembaca hanya melihat yang sudah terbit.',
    category: 'Media',
    year: '2026',
    stack: ['React', 'Vite', 'Supabase', 'PostgreSQL'],
    repo: 'https://github.com/Torrayz/pemprograman2_13nov',
    live: 'https://newshub-torray.vercel.app',
    image: shot('newshub', 1920, 1200, 'Halaman depan NewsHub dengan artikel pilihan'),
    detail: shot('newshub-studio', 1600, 1000, 'Studio NewsHub dengan daftar draf dan artikel terbit', 'Studio editor dalam mode demo. Draf dan artikel terbit dikelola di satu tempat.'),
    problem: 'Versi pertamanya latihan kuliah dengan PHP dan MySQL. Saya ingin ruang redaksi yang lebih mudah dipasang, dengan batas yang jelas antara pembaca dan editor.',
    solution: 'Tampilannya saya bangun ulang dengan React dan datanya pindah ke PostgreSQL. Izin membaca, menulis, dan menghapus ditegakkan oleh database, bukan oleh tombol yang disembunyikan.',
    path: {
      title: 'Perjalanan satu tulisan',
      steps: [
        { at: 'Draf', does: 'Editor menulis dan menyimpan, belum ada pembaca yang melihat.' },
        { at: 'Peran', does: 'Database mengecek peran akun sebelum menyimpan.', stops: 'Bukan editor, tulisan tidak tersimpan' },
        { at: 'Bukti simpan', does: 'Database mengirim balik artikel yang benar-benar berubah.', stops: 'Tidak ada yang berubah, dilaporkan gagal' },
        { at: 'Terbit', does: 'Status artikel berubah menjadi terbit.', stops: 'Draf tidak pernah terkirim ke pembaca' },
        { at: 'Halaman baca', does: 'Isi artikel ditampilkan sebagai teks biasa.' },
      ],
    },
    decisions: [
      { title: 'Mode demo yang mengaku demo', detail: 'Tanpa database, aplikasi memakai artikel contoh dan menyebutnya dengan jelas. Mode sungguhan tidak diam-diam berganti ke data contoh.' },
      { title: 'Berhasil harus ada buktinya', detail: 'Pesan sukses baru muncul kalau ada artikel yang berubah di database.' },
      { title: 'Menghapus lebih ketat dari menulis', detail: 'Editor bisa menulis. Hanya pemilik dan admin yang bisa menghapus.' },
    ],
    contribution: 'Tampilan jurnal dan studio, pemindahan data ke PostgreSQL, aturan akses, dan pengujiannya.',
    status: 'Sudah bisa dibuka publik. Studionya bisa dicoba tanpa akun lewat mode demo.',
    next: ['Uji beberapa akun editor sekaligus', 'Periksa alur terbit dari awal sampai akhir', 'Lengkapi editor teksnya'],
  },
  {
    slug: 'mister-komputer',
    name: 'Mister Komputer',
    headline: 'Kursus komputer yang tidak pernah menandai lunas sendiri.',
    summary: 'Katalog kursus, pendaftaran per akun, dan simulasi pembayaran yang ditinjau admin.',
    category: 'Kursus',
    year: '2026',
    stack: ['React', 'Vite', 'Supabase', 'PostgreSQL'],
    repo: 'https://github.com/Torrayz/pemprograman2_21des',
    live: 'https://mister-komputer-torray.vercel.app',
    image: shot('mister-komputer', 1920, 927, 'Halaman depan Mister Komputer'),
    detail: shot('mister-komputer-katalog', 1600, 911, 'Katalog Mister Komputer dengan enam program kursus', 'Enam kursus contoh dari tugas aslinya. Harganya hanya ilustrasi.'),
    problem: 'Versi lamanya berupa halaman PHP dengan MySQL dan Docker. Katalog, akun, dan pembayaran perlu dipisah supaya hak aksesnya jelas.',
    solution: 'React mengurus katalog dan ruang belajar, Supabase mengurus akun dan data. Permintaan pembayaran hanya bisa masuk lewat satu fungsi database yang memeriksa isinya.',
    path: {
      title: 'Perjalanan satu pendaftaran',
      steps: [
        { at: 'Katalog', does: 'Enam kursus bisa dilihat tanpa akun.' },
        { at: 'Akun', does: 'Pendaftaran terikat pada akun yang sedang masuk.', stops: 'Belum masuk, diminta login dulu' },
        { at: 'Pendaftaran', does: 'Satu akun hanya bisa mendaftar satu kali di tiap kursus.', stops: 'Pendaftaran ganda ditolak database' },
        { at: 'Permintaan bayar', does: 'Browser hanya mengirim pendaftaran dan metode bayar, bukan nominalnya.' },
        { at: 'Tinjauan admin', does: 'Pemilik atau admin menyetujui satu per satu.', stops: 'Belum ditinjau, statusnya tetap menunggu' },
      ],
    },
    decisions: [
      { title: 'Tidak ada yang otomatis lunas', detail: 'Pembayarannya simulasi. Setiap permintaan mulai dari status menunggu.' },
      { title: 'Satu pintu untuk pembayaran', detail: 'Aplikasi tidak menulis langsung ke tabel pembayaran. Semuanya lewat fungsi yang sama.' },
      { title: 'Tanpa data orang lain', detail: 'Yang dipindahkan dari versi lama hanya enam kursus contoh, bukan data penggunanya.' },
    ],
    contribution: 'Pemindahan dari PHP ke React, pembagian hak akses, data kursus, dan alur pembayaran simulasi.',
    status: 'Sudah bisa dibuka publik sebagai purwarupa. Tidak memproses uang sungguhan.',
    next: ['Uji alur pembayaran simulasi', 'Periksa ulang peran admin', 'Lengkapi pengalaman belajarnya'],
  },
  {
    slug: 'torray-student',
    name: 'Torray Student',
    headline: 'Catatan akademik yang hanya terbuka untuk pemiliknya.',
    summary: 'Ruang kerja untuk data mahasiswa, profil, dan tugas kuliah. Tiap akun punya datanya sendiri.',
    category: 'Akademik',
    year: '2026',
    stack: ['Vite', 'JavaScript', 'CSS', 'Supabase'],
    repo: 'https://github.com/Torrayz/Torrayweb',
    live: 'https://torray-student.vercel.app',
    image: shot('torray-student', 1920, 1049, 'Pratinjau ruang kerja Torray Student dengan daftar tugas contoh'),
    problem: 'Ini berawal dari latihan tambah, ubah, dan hapus data mahasiswa. Supaya layak dipakai sendiri, datanya perlu pemilik, riwayat, dan tempat untuk tugas kuliah.',
    solution: 'Setiap data terikat pada akun pembuatnya lewat aturan di database. Riwayat perubahan juga ditulis oleh database, bukan oleh tampilan yang bisa dilewati.',
    path: {
      title: 'Perjalanan satu data mahasiswa',
      steps: [
        { at: 'Formulir', does: 'Nama, program studi, dan status diisi di satu tempat.' },
        { at: 'Nomor', does: 'Nomor mahasiswa dicek sebelum disimpan.', stops: 'Sudah terdaftar, data tidak digandakan' },
        { at: 'Pemilik', does: 'Database mencocokkan data dengan akun yang masuk.', stops: 'Akun lain tidak membaca apa pun' },
        { at: 'Riwayat', does: 'Setiap perubahan dicatat otomatis oleh database.' },
        { at: 'Ekspor', does: 'Daftar bisa diunduh sebagai CSV.' },
      ],
    },
    decisions: [
      { title: 'Riwayat ditulis database', detail: 'Catatan perubahan tetap ada walaupun datanya diubah dari luar tampilan ini.' },
      { title: 'Pratinjau tanpa data asli', detail: 'Halaman contoh yang bisa dibuka publik memakai nama dan tugas yang disamarkan.' },
      { title: 'Tanpa framework', detail: 'Tampilannya JavaScript biasa, cukup untuk satu ruang kerja kecil.' },
    ],
    contribution: 'Dasbor, profil, formulir data, penyaring, ekspor CSV, dan aturan akses di database.',
    status: 'Sudah bisa dibuka publik. Ruang kerjanya memerlukan akun.',
    next: ['Lengkapi pengelolaan tugas', 'Pengingat tenggat', 'Uji privasi antar akun'],
  },
  {
    slug: 'blooming-garden',
    name: 'Blooming Garden',
    headline: 'Taman bunga yang digambar dan digerakkan dengan CSS.',
    summary: 'Bunga, cahaya, dan rumput dari lapisan CSS. Gerakannya bisa dijeda kapan saja.',
    category: 'Animasi',
    year: '2026',
    stack: ['HTML', 'CSS', 'JavaScript'],
    repo: 'https://github.com/Torrayz/bunga',
    image: shot('blooming-garden', 1920, 1200, 'Bunga berwarna toska yang digambar dengan CSS, dengan tombol jeda animasi'),
    problem: 'Satu aturan CSS di akhir berkas menghentikan semua animasi. Tamannya muncul, tetapi tidak pernah mekar.',
    solution: 'Aturan itu sekarang hanya berlaku saat pengunjung menekan jeda. Musik yang menyala sendiri saya hapus, dan taman mengikuti preferensi gerak dari perangkat.',
    path: {
      title: 'Perjalanan satu gerakan',
      steps: [
        { at: 'Lapisan', does: 'Kelopak, daun, dan rumput disusun dari elemen CSS.' },
        { at: 'Preferensi gerak', does: 'Pengaturan perangkat dibaca sebelum animasi mulai.', stops: 'Gerak dikurangi, taman mulai dalam keadaan diam' },
        { at: 'Tombol jeda', does: 'Pengunjung bisa berhenti dan melanjutkan.', stops: 'Dijeda, semua lapisan berhenti bersama' },
        { at: 'Taman', does: 'Bunga, cahaya, dan rumput bergerak dalam satu irama.' },
      ],
    },
    decisions: [
      { title: 'Jeda untuk semua', detail: 'Tombolnya menghentikan seluruh taman, bukan sebagian lapisan saja.' },
      { title: 'Tidak ada suara mendadak', detail: 'Halaman tidak lagi memutar musik tanpa diminta.' },
      { title: 'Tanpa gambar', detail: 'Bentuk bunganya dibuat dari CSS, bukan dari berkas gambar.' },
    ],
    contribution: 'Pemulihan animasi, tombol jeda, dan penyesuaian untuk HP serta preferensi gerak.',
    status: 'Kodenya terbuka di GitHub. Belum ada alamat publiknya.',
    next: ['Periksa di beberapa browser', 'Ringankan animasinya', 'Coba variasi warna'],
  },
  {
    slug: 'idx-screener',
    name: 'IDX Screener Pro',
    headline: 'Penyaring saham Indonesia untuk web dan Android.',
    summary: 'Grafik harga, indikator teknikal, dan latihan transaksi. Hitungannya berjalan di server Python.',
    category: 'Data pasar',
    year: '2026',
    stack: ['Vite', 'JavaScript', 'Python', 'FastAPI', 'SQLite', 'GitHub Actions'],
    repo: 'https://github.com/Torrayz/screnidx',
    image: shot('idx-screener', 1880, 1050, 'Grafik harga BBCA dan daftar pantauan di IDX Screener Pro'),
    detail: shot('idx-screener-grafik', 930, 700, 'Daftar pantauan saham perbankan dan grafik harga enam bulan', 'Daftar pantauan dan grafik enam bulan dari tangkapan layar di repositorinya.'),
    problem: 'Sumber data pasar bisa lambat dan membatasi permintaan. Kalau semua hitungan dilakukan di HP, tampilannya ikut berat.',
    solution: 'Server FastAPI mengambil data, menyimpannya sebentar, dan menghitung indikatornya. Web dan aplikasi Android memakai tampilan yang sama dan tinggal menggambar hasilnya.',
    path: {
      title: 'Perjalanan satu permintaan data',
      steps: [
        { at: 'Tampilan', does: 'Pengguna memilih saham dan rentang waktu.' },
        { at: 'Sesi', does: 'Web memakai cookie, Android memakai token.', stops: 'Tanpa sesi, permintaan ditolak' },
        { at: 'Cache', does: 'Data yang masih segar langsung dipakai lagi.' },
        { at: 'Mesin hitung', does: 'RSI, MACD, dan ukuran risiko dihitung dengan pandas.' },
        { at: 'Grafik', does: 'Hasilnya digambar di layar pengguna.' },
      ],
    },
    decisions: [
      { title: 'Kesimpulan yang bisa diulang', detail: 'Agen risetnya memakai aturan tetap dan bawaannya tidak memanggil model bahasa.' },
      { title: 'Satu tampilan, dua perangkat', detail: 'Aplikasi Android membungkus tampilan web yang sama dengan Tauri dan Rust.' },
      { title: 'Latihan tanpa uang', detail: 'Transaksi latihan disimpan di SQLite dan tidak terhubung ke bursa.' },
      { title: 'Kata sandi di-hash', detail: 'Server menyimpan hasil scrypt, bukan kata sandinya.' },
    ],
    contribution: 'Pemisahan tampilan dan API, mesin hitung, latihan transaksi, serta pembungkus Android.',
    status: 'Eksperimen pribadi untuk belajar. Hasilnya bukan saran investasi.',
    next: ['Periksa ketepatan sumber data', 'Uji kecepatan dan cache', 'Audit keandalan API'],
  },
  {
    slug: 'opencode-agentrouter',
    name: 'OpenCode + AgentRouter',
    headline: 'Proxy lokal yang menjaga percakapan agen tetap utuh.',
    summary: 'Penghubung OpenCode dan AgentRouter. Jawaban model mengalir begitu tiap bagian tiba.',
    category: 'Integrasi AI',
    year: '2026',
    stack: ['Node.js', 'LLM API', 'PowerShell'],
    repo: 'https://github.com/Torrayz/opencode-agentrouter',
    problem: 'Satu percakapan dengan agen coding bisa memuat teks, gambar, dan hasil pemanggilan alat. Formatnya perlu disesuaikan untuk API model tanpa kehilangan konteks itu.',
    solution: 'Proxy Node.js di komputer sendiri menyusun teks menjadi transkrip. Gambar dan hasil alat tetap dikirim terpisah, dan balasannya diteruskan tanpa menunggu selesai.',
    path: {
      title: 'Perjalanan satu permintaan',
      steps: [
        { at: 'OpenCode', does: 'Mengirim teks, gambar, dan hasil alat.' },
        { at: 'Pemeriksaan', does: 'Ukuran dan isi permintaan dicek dulu.', stops: 'Di atas 32 MB atau tidak sah, ditolak' },
        { at: 'Transkrip', does: 'Teks disusun ulang, gambar dan hasil alat dibiarkan terpisah.' },
        { at: 'AgentRouter', does: 'Permintaan diteruskan ke model.', stops: 'Sambungan putus, pengguna mendapat pesan yang aman' },
        { at: 'Balasan', does: 'Setiap bagian jawaban langsung diteruskan ke OpenCode.' },
      ],
    },
    decisions: [
      { title: 'Hanya untuk komputer sendiri', detail: 'Proxy mendengarkan di 127.0.0.1, jadi tidak bisa dihubungi dari perangkat lain.' },
      { title: 'Berhenti saat pengguna berhenti', detail: 'Kalau sambungan ditutup, permintaan ke model ikut dibatalkan.' },
      { title: 'Pemasangan yang hati-hati', detail: 'Skrip PowerShell membuat cadangan dan mempertahankan komentar di berkas konfigurasi.' },
    ],
    contribution: 'Proxy, skrip pemasangan untuk Windows, dan pengujian dengan server tiruan.',
    status: 'Sembilan pengujian lolos di Linux. Beberapa perilaku di Windows belum diverifikasi.',
    next: ['Uji startup setelah login ulang di Windows', 'Periksa pemanggilan alat di Windows', 'Uji pemulihan kalau proxy berhenti'],
  },
];

export const getProject = (slug: string) => projects.find((project) => project.slug === slug);

/** The project after this one, starting again from the top at the end. */
export const nextProject = (slug: string) => projects[(projects.findIndex((project) => project.slug === slug) + 1) % projects.length];
