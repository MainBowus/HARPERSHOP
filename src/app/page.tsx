import { CopyIp } from "@/components/CopyIp";
import { Section } from "@/components/Section";
import { site, systems, roadmap } from "@/lib/site";

const nav = [["about", "เกี่ยวกับ"], ["systems", "ระบบ"], ["roadmap", "Roadmap"], ["contact", "ติดต่อ"]];

export default function Home() {
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-10 flex flex-wrap justify-between gap-2 bg-bg/80 px-6 py-5 backdrop-blur">
        <a href="#" className="font-mono font-bold">{site.name}<span className="text-gold">_</span></a>
        <nav className="flex gap-4 text-sm">
          {nav.map(([id, label]) => <a key={id} href={`#${id}`} className="hover:text-gold">{label}</a>)}
        </nav>
      </header>
      <main>
        <section className="flex min-h-svh flex-col items-center justify-center gap-6 px-4 text-center bg-[radial-gradient(ellipse_at_50%_35%,rgb(139_92_246/.25),transparent_60%)]">
          <h1 className="text-5xl font-bold sm:text-7xl">{site.name}</h1>
          <p className="text-muted">Minecraft MMO Open World พร้อมโหมด Survival</p>
          <CopyIp ip={site.ip} />
          <p className="text-sm text-muted">เวอร์ชัน: {site.version}</p>
        </section>
        <Section id="about" title="โลกของ Harperfun">
          <p className="mx-auto max-w-2xl text-center leading-8 text-muted">
            เซิร์ฟเวอร์แนว MMO ที่เน้นความลึกและความก้าวหน้าของตัวละคร ระบบเกมหลายระบบเชื่อมโยงกันในโลกเดียว
          </p>
        </Section>
        <Section id="systems" title="ระบบในเกม">
          <div className="grid gap-6 sm:grid-cols-2">
            {systems.map(([name, text]) => (
              <article key={name} className="card">
                <h3 className="mb-2 text-xl font-bold">{name}</h3>
                <p className="text-muted">{text}</p>
              </article>
            ))}
          </div>
        </Section>
        <Section id="roadmap" title="Roadmap">
          <div className="grid gap-6 sm:grid-cols-2">
            {roadmap.map((group) => (
              <div key={group.state} className="card">
                <h3 className="mb-4 font-bold text-gold">{group.state}</h3>
                <ul className="flex flex-wrap gap-2">
                  {group.items.map((i) => <li key={i} className="rounded-lg border border-white/10 px-3 py-1.5 text-sm">{i}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </Section>
        <Section id="contact" title="มาเล่นด้วยกัน">
          <p className="text-center">
            <a href={site.discord} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full bg-gold px-9 py-3 font-bold text-black">เข้า Discord</a>
          </p>
        </Section>
      </main>
      <footer className="py-10 text-center text-sm text-muted">© {new Date().getFullYear()} {site.name} · ไม่ใช่บริการทางการของ Minecraft และไม่ได้เกี่ยวข้องกับ Mojang หรือ Microsoft</footer>
    </>
  );
}
