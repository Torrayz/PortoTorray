const steps = [
  { name: 'OpenCode', detail: 'Mengirim pesan dan konteks' },
  { name: 'Proxy lokal', detail: 'Menyesuaikan format pesan' },
  { name: 'AgentRouter', detail: 'Mengirim balasan model secara bertahap' },
];

export function RequestFlow() {
  return (
    <ol className="flow" aria-label="Alur permintaan ke model AI">
      {steps.map(({ name, detail }) => <li key={name}><strong>{name}</strong><span>{detail}</span></li>)}
    </ol>
  );
}
