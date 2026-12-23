/* eslint-disable @next/next/no-img-element */
import { CopyIp } from "@/components/CopyIp";
import { Net, Typed } from "@/components/HeroFx";
import { UserMenu } from "@/components/UserMenu";
import { Section } from "@/components/Section";
import { HomeScrollToTop } from "@/components/HomeScrollToTop";
import { faq, steps } from "@/lib/content";
import { db } from "@/lib/db";
import { site, systems, roadmap } from "@/lib/site";

const nav = [["about", "เกี่ยวกับ"], ["showcase", "ภาพและคลิป"], ["systems", "ระบบ"], ["join", "วิธีเข้าเล่น"], ["roadmap", "Roadmap"], ["faq", "คำถาม"], ["news", "ข่าวสาร"], ["/shop", "ร้านค้า"]];
const gold = "rounded-full bg-gold px-5 py-2 font-bold text-black";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [featuredProducts, latestPosts] = await Promise.all([
    db.product.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
      take: 3,
      select: { id: true, name: true, description: true, price: true, imageMime: true },
    }),
    db.post.findMany({
      orderBy: { createdAt: "desc" },
      take: 3,
      select: { id: true, title: true, body: true, createdAt: true, imageMime: true },
    }),
  ]);
  return (
    <>
      <HomeScrollToTop />
      <header className="fixed inset-x-0 top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/5 bg-bg/80 px-6 py-4 backdrop-blur">
        <a href="#home" className="font-mono text-lg font-bold">{site.name}<span className="text-gold">_</span></a>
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
      <main id="home">
        <section className="relative flex min-h-svh items-center justify-center overflow-hidden px-4 text-center">
          <Net />
          <div className="relative flex flex-col items-center gap-6">
            <p className="rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[.2em] text-violet-200">Minecraft MMO · Open World · Survival</p>
            <h1 className="bg-linear-to-r from-accent via-ink to-gold bg-clip-text pb-2 text-6xl font-bold text-transparent sm:text-8xl">{site.name}</h1>
            <p className="max-w-2xl leading-7 text-muted">ออกผจญภัยในโลก MMO ที่มีพื้นที่ให้สำรวจ พัฒนาตัวละคร และพบกับระบบเกมที่ออกแบบมาสำหรับ Harperfun พร้อมโหมด Survival สำหรับประสบการณ์อีกรูปแบบหนึ่ง</p>
            <Typed />
            <CopyIp ip={site.ip} />
            <p className="text-sm text-muted">เวอร์ชัน: {site.version}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <a href="#join" className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-bold transition hover:border-accent hover:text-gold">วิธีเข้าเล่น</a>
              <a href={site.discord} target="_blank" rel="noopener noreferrer" className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-bold transition hover:border-accent hover:text-gold">เข้าร่วมชุมชน</a>
              <a href="/shop" className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110">ดูร้านค้า</a>
            </div>
          </div>
        </section>
        <Section id="showcase" title="สัมผัสบรรยากาศ Harperfun" lead="ชมภาพและคลิปจากโลกในเกม เพื่อทำความรู้จักกับการผจญภัยที่รออยู่">
          <div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
            <article className="card">
              <div className="aspect-video overflow-hidden rounded-xl border border-white/10">
                <iframe
                  src="https://www.youtube-nocookie.com/embed/87nv44JSDNU"
                  title="วิดีโอแนะนำเซิร์ฟเวอร์ Harperfun"
                  className="h-full w-full"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
              <h3 className="mt-3 font-bold">คลิปแนะนำเซิร์ฟเวอร์</h3>
              <p className="mt-1 text-sm leading-6 text-muted">รับชมบรรยากาศและการผจญภัยในโลก Harperfun</p>
            </article>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
              <article className="card">
                <img src="/harperfun-boss.png" alt="ตัวละครนักรบพร้อมโล่และอาวุธหน้าปราสาทใน Harperfun" className="aspect-[4/3] w-full rounded-xl border border-white/10 object-cover" />
                <h3 className="mt-3 font-bold">เผชิญหน้าความท้าทาย</h3>
                <p className="mt-1 text-sm leading-6 text-muted">ออกผจญภัยท่ามกลางสถาปัตยกรรมและบรรยากาศแฟนตาซี</p>
              </article>
              <article className="card">
                <img src="/harperfun-world.png" alt="ภาพมุมกว้างของภูมิประเทศและพื้นที่สำรวจในโลก Harperfun" className="aspect-video w-full rounded-xl border border-white/10 object-cover" />
                <h3 className="mt-3 font-bold">สำรวจโลกกว้าง</h3>
                <p className="mt-1 text-sm leading-6 text-muted">พบกับภูมิประเทศหลากหลายและพื้นที่ให้ค้นพบ</p>
              </article>
            </div>
          </div>
        </Section>
        <Section id="news" title="ข่าวสารล่าสุด" lead="ประกาศ กิจกรรม และอัปเดตจากทีมงาน Harperfun">
          {latestPosts.length ? <>
            <div className="grid gap-5 md:grid-cols-3">
              {latestPosts.map((post, index) => (
                <article key={post.id} className={`card flex flex-col gap-3 ${index === 0 ? "border-gold/25 bg-gold/[.04]" : ""}`}>
                  {post.imageMime && <img src={`/api/news/${post.id}/image`} alt={`รูปประกอบข่าว ${post.title}`} className="aspect-video w-full rounded-xl border border-white/10 object-cover" />}
                  <time dateTime={post.createdAt.toISOString()} className="text-xs font-semibold text-gold">
                    {post.createdAt.toLocaleDateString("th-TH", { dateStyle: "long", timeZone: "Asia/Bangkok" })}
                  </time>
                  <h3 className="text-lg font-bold leading-snug">{post.title}</h3>
                  <p className="line-clamp-4 whitespace-pre-wrap text-sm leading-7 text-muted">{post.body}</p>
                </article>
              ))}
            </div>
            <p className="mt-6 text-center">
              <a href="/news" className="inline-flex rounded-full border border-white/15 px-5 py-2.5 text-sm font-bold transition hover:border-accent hover:text-gold">อ่านข่าวสารทั้งหมด</a>
            </p>
          </> : <div className="card space-y-3 py-8 text-center">
            <h3 className="text-lg font-bold">ติดตามข่าวสารจาก Harperfun</h3>
            <p className="text-sm leading-6 text-muted">เมื่อมีประกาศหรือกิจกรรมใหม่ ข่าวล่าสุดจะแสดงที่นี่และในหน้าข่าวสาร</p>
            <p><a href={site.discord} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-full border border-white/15 px-5 py-2 text-sm font-bold transition hover:border-accent hover:text-gold">เข้าร่วม Discord</a></p>
          </div>}
        </Section>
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
              <p>Harperfun คือเซิร์ฟเวอร์ Minecraft แนว MMO Open World ที่ชวนให้คุณออกสำรวจโลก ค่อย ๆ พัฒนาตัวละคร และค้นหาแนวทางการเล่นที่เข้ากับตัวเอง</p>
              <p>ภายในโลกมีระบบเศรษฐกิจของผู้เล่น ไอเทมและโมเดลที่ออกแบบเฉพาะ รวมถึงโหมด Survival ที่แยกประสบการณ์ออกจากโลก MMO</p>
              <p className="font-bold text-gold">โลก MMO ขนาด 2000×2000 บล็อก พร้อมพื้นที่ให้สำรวจและติดตามการพัฒนาต่อไป</p>
              <p>ผู้เล่นใหม่สามารถเริ่มจากการเข้าร่วม Discord เพื่อติดตามประกาศ ตรวจสอบเวอร์ชันที่รองรับ และสอบถามทีมงานก่อนเข้าเกม</p>
            </div>
          </div>
        </Section>
        <Section id="systems" title="ระบบในเกม" lead="ทำความรู้จักกับองค์ประกอบหลักที่สร้างประสบการณ์ของ Harperfun">
          <div className="grid gap-6 sm:grid-cols-2">
            {systems.map(([name, text]) => (
              <article key={name} className="card">
                <h3 className="mb-2 text-xl font-bold">{name}</h3>
                <p className="leading-7 text-muted">{text}</p>
              </article>
            ))}
          </div>
          <p className="mx-auto mt-6 max-w-2xl text-center text-sm leading-7 text-muted">รายละเอียดและการเปิดใช้งานของแต่ละระบบอาจมีการเปลี่ยนแปลง ติดตามประกาศล่าสุดจากทีมงานก่อนเริ่มเล่น</p>
        </Section>
        <Section id="join" title="เริ่มต้นผจญภัย" lead="เตรียมตัวให้พร้อม แล้วเข้ามาสำรวจโลกของ Harperfun">
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([name, text], i) => (
              <li key={name} className="card">
                <span className="font-mono text-3xl font-bold text-accent">{i + 1}</span>
                <h3 className="my-2 font-bold">{name}</h3>
                <p className="text-sm leading-6 text-muted">{text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-center text-sm leading-7 text-muted">ก่อนเข้าเกม ตรวจสอบเวอร์ชันและรายละเอียดการเชื่อมต่อจากประกาศล่าสุด หากติดปัญหาสามารถสอบถามชุมชนใน Discord ได้</p>
          <p className="mt-5 text-center">
            <a href={site.discord} target="_blank" rel="noopener noreferrer" className={`inline-block ${gold}`}>ไปที่ Discord</a>
          </p>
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
          <div className="space-y-4 text-center">
            <p className="leading-7 text-muted">ติดตามประกาศล่าสุด สอบถามวิธีเข้าเล่น และพูดคุยกับชุมชน Harperfun ได้ที่ Discord</p>
            <a href={site.discord} target="_blank" rel="noopener noreferrer" className={`inline-block ${gold}`}>เข้า Discord</a>
          </div>
        </Section>
      </main>
      <footer className="border-t border-accent/40 px-4 py-10 text-center text-sm text-muted">
        <p>จัดทำเว็บไซต์โดย <span className="font-bold text-ink">MainBowUs</span></p>
        <p>© {new Date().getFullYear()} {site.name} · สงวนสิทธิ์ตามที่เกี่ยวข้อง</p>
        <p className="mt-2 text-xs">Minecraft เป็นเครื่องหมายการค้าของ Mojang Studios และ Microsoft เว็บไซต์นี้ไม่ใช่บริการทางการและไม่มีความเกี่ยวข้องกับ Mojang Studios หรือ Microsoft</p>
      </footer>
    </>
  );
}
