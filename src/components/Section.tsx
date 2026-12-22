export function Section({ id, title, lead, children }: { id: string; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="dots px-4 py-24 even:bg-surface">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center text-4xl font-bold">{title}</h2>
        <div className="mx-auto mt-4 h-1 w-14 rounded bg-linear-to-r from-accent to-gold" />
        {lead && <p className="mx-auto mt-6 max-w-2xl text-center leading-8 text-muted">{lead}</p>}
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}
