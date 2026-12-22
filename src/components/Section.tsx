export function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="dots px-4 py-24 even:bg-surface">
      <div className="mx-auto max-w-5xl">
        <h2 className="mb-10 text-center text-4xl font-bold">{title}</h2>
        {children}
      </div>
    </section>
  );
}
