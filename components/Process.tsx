import { Code2, Network, Terminal } from 'lucide-react';
import { Reveal } from './Reveal';

const stages = [
  {
    title: 'Petakan alur data',
    detail: 'Saya tentukan data yang perlu dikirim ke model. Di OpenCode, misalnya, gambar dan hasil pemanggilan alat bisa sama pentingnya dengan teks.',
    icon: Network,
  },
  {
    title: 'Buat prototipe',
    detail: 'Saya pakai asisten coding untuk mencoba ide, lalu meninjau kodenya dan menghubungkan prototipe ke API.',
    icon: Code2,
  },
  {
    title: 'Uji sebelum rilis',
    detail: 'Saya periksa hasilnya saat API merespons normal, menolak permintaan, atau terputus di tengah proses.',
    icon: Terminal,
  },
];

export function Process() {
  return (
    <section className="statement-strip" aria-labelledby="process-title">
      <div className="container process-layout">
        <Reveal className="process-intro">
          <p className="overline">03 / Cara kerja</p>
          <h2 id="process-title">Dari rancangan<br />ke <em>rilis.</em></h2>
          <p>Saat membuat fitur AI, saya mulai dengan satu pertanyaan: bagian mana dari pekerjaan pengguna yang bisa dibantu oleh model?</p>
        </Reveal>
        <ol className="process-steps">
          {stages.map(({title, detail, icon: Icon}, index) => (
            <li key={title}>
              <Reveal className="process-step" delay={index * .1}>
                <span className="process-index" aria-hidden>0{index + 1}</span>
                <div><h3>{title}</h3><p>{detail}</p></div>
                <Icon size={22} aria-hidden />
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
