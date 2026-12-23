/* eslint-disable @next/next/no-img-element */
import { CopyIp } from "@/components/CopyIp";
import { Net, Typed } from "@/components/HeroFx";
import { UserMenu } from "@/components/UserMenu";
import { Section } from "@/components/Section";
import { faq, steps } from "@/lib/content";
import { db } from "@/lib/db";
import { site, systems, roadmap } from "@/lib/site";

const nav = [["about", "เกี่ยวกับ"], ["systems", "ระบบ"], ["join", "วิธีเข้าเล่น"], ["roadmap", "Roadmap"], ["faq", "คำถาม"], ["/news", "ข่าว"], ["/shop", "ร้านค้า"]];
const gold = "rounded-full bg-gold px-5 py-2 font-bold text-black";

export const dynamic = "force-dynamic";

export default async function Home() {
  const featuredProducts = await db.product.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    take: 3,
    select: { id: true, name: true, description: true, price: true, imageMime: true },
  });
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/5 bg-bg/80 px-6 py-4 backdrop-blur">
        <a href="#" className="font-mono text-lg font-bold">{site.name}<span className="text-gold">_</span></a>
        <nav className="hidden gap-6 text-sm md:flex">
          {nav.map(([id, label]) => <a key={id} href={id.startsWith("/") ? id : `#${id}`} className="hover:text-gold">{label}</a>)}
        </nav>
        <details className="relative md:hidden">
          <summary className="cursor-pointer list-none rounded-full border border-white/15 px-4 py-2 text-sm">เมนู <span aria-hidden="true">⌄</span></summary>
          <nav aria-label="เมนูหลัก" className="absolute right-0 top-12 z-20 grid w-48 gap-1 rounded-2xl border border-white/10 bg-surface p-2 text-left shadow-2xl">
            {nav.map(([id, label]) => <a key={id} href={id.startsWith("/") ? id : `#${id}`} className="rounded-lg px-3 py-2 hover:bg-white/5 hover:text-gold">{label}</a>)}
          </nav>
        </details>
        <UserMenu />
      </header>
      <main>
        <section className="relative flex min-h-svh items-center justify-center overflow-hidden px-4 text-center">
          <Net />
          <div className="relative flex flex-col items-center gap-6">
            <h1 className="bg-linear-to-r from-accent via-ink to-gold bg-clip-text pb-2 text-6xl font-bold text-transparent sm:text-8xl">{site.name}</h1>
            <p className="text-muted">Minecraft MMO Open World พร้อมโหมด Survival</p>
            <Typed />
            <CopyIp ip={site.ip} />
            <p className="text-sm text-muted">เวอร์ชัน: {site.version}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <a href="#join" className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-bold transition hover:border-accent hover:text-gold">วิธีเข้าเล่น</a>
              <a href="/shop" className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110">ดูร้านค้า</a>
            </div>
          </div>
        </section>
        <Section id="featured" title="ของเด่นใน Harperfun" lead="ไอเทมและสิทธิพิเศษที่พร้อมให้คุณพกเข้าสู่การผจญภัย">
          {featuredProducts.length > 0 ? <>
            <div className="grid gap-5 md:grid-cols-3">
              {featuredProducts.map((p) => (
                <article key={p.id} className="card flex flex-col gap-3">
                  {p.imageMime
                    ? <img src={`/api/product/${p.id}/image`} alt={`รูปสินค้า ${p.name}`} className="aspect-[4/3] w-full rounded-xl border border-white/10 object-cover" />
                    : <div className="grid aspect-[4/3] place-items-center rounded-xl border border-white/10 bg-linear-to-br from-accent/20 via-surface to-gold/10 font-mono text-sm text-muted">HARPERFUN · ITEM</div>}
                  <h3 className="text-xl font-bold">{p.name}</h3>
                  <p className="grow text-sm leading-6 text-muted">{p.description}</p>
                  <p className="text-xl font-bold text-gold">{p.price.toLocaleString("th-TH")} <span className="text-sm font-normal">บาท</span></p>
                </article>
              ))}
            </div>
            <p className="mt-6 text-center"><a href="/shop" className="inline-flex rounded-full bg-gold px-6 py-3 font-bold text-black transition hover:brightness-110">เลือกดูสินค้าทั้งหมด</a></p>
          </> : <div className="card flex flex-col items-center gap-3 py-10 text-center">
            <p className="font-bold">กำลังเตรียมสินค้าสำหรับการผจญภัยครั้งถัดไป</p>
            <a href="/shop" className="rounded-full border border-white/15 px-5 py-2 text-sm hover:border-accent hover:text-gold">ไปที่ร้านค้า</a>
          </div>}
        </Section>
        <Section id="about" title="โลกของ Harperfun">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <img src="/mcserver.jpg" alt="ภาพจากเซิร์ฟเวอร์ Harperfun" className="w-full rounded-3xl border border-accent/50 shadow-[0_24px_70px_rgb(139_92_246/.3)]" />
            <div className="space-y-4 leading-8 text-muted">
              <p>Harperfun เป็นเซิร์ฟเวอร์แนว MMO ที่เน้นความลึกของการเล่นและความก้าวหน้าของตัวละคร</p>
              <p>ระบบเกมหลายระบบเชื่อมโยงกันในโลกเดียว พร้อมเศรษฐกิจหมุนเวียน ปลั๊กอิน และโมเดลที่ปรับแต่งเอง</p>
              <p className="font-bold text-gold">แผนที่ MMO ขนาด 2000×2000 บล็อก</p>
            </div>
          </div>
        </Section>
        <Section id="systems" title="ระบบในเกม" lead="แกนหลักของประสบการณ์ใน Harperfun">
          <div className="grid gap-6 sm:grid-cols-2">
            {systems.map(([name, text]) => (
              <article key={name} className="card">
                <h3 className="mb-2 text-xl font-bold">{name}</h3>
                <p className="leading-7 text-muted">{text}</p>
              </article>
            ))}
          </div>
        </Section>
        <Section id="join" title="วิธีเข้าเล่น">
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([name, text], i) => (
              <li key={name} className="card">
                <span className="font-mono text-3xl font-bold text-accent">{i + 1}</span>
                <h3 className="my-2 font-bold">{name}</h3>
                <p className="text-sm leading-6 text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </Section>
        <Section id="roadmap" title="Roadmap" lead="สิ่งที่กำลังทำ และสิ่งที่วางแผนไว้">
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
        <Section id="faq" title="คำถามที่พบบ่อย">
          <div className="mx-auto max-w-2xl space-y-4">
            {faq.map(([q, a]) => (
              <details key={q} className="card">
                <summary className="cursor-pointer font-bold">{q}</summary>
                <p className="mt-3 text-muted">{a}</p>
              </details>
            ))}
          </div>
        </Section>
        <Section id="contact" title="มาเล่นด้วยกัน" lead="พูดคุยกับผู้เล่นและติดตามความคืบหน้าของเซิร์ฟเวอร์">
          <p className="text-center">
            <a href={site.discord} target="_blank" rel="noopener noreferrer" className={`inline-block ${gold}`}>เข้า Discord</a>
          </p>
        </Section>
      </main>
      <footer className="border-t border-accent/40 px-4 py-10 text-center text-sm text-muted">
        © {new Date().getFullYear()} {site.name}<br />ไม่ใช่บริการทางการของ Minecraft และไม่ได้เกี่ยวข้องกับ Mojang หรือ Microsoft
      </footer>
    </>
  );
}
