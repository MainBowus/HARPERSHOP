/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function News() {
  const [posts, user] = await Promise.all([
    db.post.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { id: true, title: true, body: true, createdAt: true, imageMime: true },
    }),
    getUser(),
  ]);
  const returnHref = user ? "/dashboard" : "/";
  const returnLabel = user ? "กลับแดชบอร์ด" : "กลับหน้าแรก";
  const latest = posts[0];
  return (
    <main className="dots min-h-svh">
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
        <Link href={returnHref} className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-muted transition hover:border-accent/50 hover:text-gold">
          <span aria-hidden="true">←</span>{returnLabel}
        </Link>
        <header className="relative overflow-hidden rounded-3xl border border-accent/20 bg-[radial-gradient(ellipse_at_85%_0%,rgb(139_92_246/.24),transparent_55%),linear-gradient(135deg,rgb(255_255_255/.06),rgb(255_255_255/.015))] px-6 py-10 sm:px-10 sm:py-14">
          <div className="relative z-10 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[.24em] text-gold">HARPERFUN · COMMUNITY</p>
            <h1 className="mt-3 text-4xl font-bold sm:text-5xl">ข่าวสารและประกาศ</h1>
            <p className="mt-4 leading-7 text-muted">ติดตามข่าวอัปเดต กิจกรรม และประกาศสำคัญจากทีมงาน Harperfun</p>
            <p className="mt-6 text-sm text-muted">{posts.length} ประกาศล่าสุด</p>
          </div>
          <span aria-hidden="true" className="pointer-events-none absolute -right-4 -top-16 select-none font-mono text-[12rem] font-bold leading-none text-white/[.025]">H</span>
        </header>

        {!posts.length ? <section className="card space-y-4 py-12 text-center">
          <span aria-hidden="true" className="text-4xl">✦</span>
          <h2 className="text-2xl font-bold">ยังไม่มีประกาศใหม่</h2>
          <p className="mx-auto max-w-md leading-7 text-muted">เมื่อมีข่าวอัปเดตจากทีมงาน จะปรากฏที่หน้านี้ ระหว่างนี้เข้าร่วม Discord เพื่อพูดคุยกับชุมชนได้เลย</p>
          <a href="https://discord.gg/2478tbaFxA" target="_blank" rel="noopener noreferrer"
            className="inline-flex rounded-full bg-accent px-5 py-2.5 font-bold text-white transition hover:brightness-110">เข้าร่วม Discord</a>
        </section> : <section aria-label="รายการข่าวสาร" className="space-y-5">
          {latest && <article className="relative overflow-hidden rounded-3xl border border-gold/20 bg-[linear-gradient(135deg,rgb(245_197_66/.08),rgb(255_255_255/.025)_55%)]">
            {latest.imageMime && <img src={`/api/news/${latest.id}/image`} alt={`รูปประกอบข่าว ${latest.title}`} className="max-h-[28rem] w-full object-cover" />}
            <div className="p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-widest text-gold">ประกาศล่าสุด</p>
              <time dateTime={latest.createdAt.toISOString()} className="mt-4 block text-sm text-muted">
                {latest.createdAt.toLocaleDateString("th-TH", { dateStyle: "long", timeZone: "Asia/Bangkok" })}
              </time>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{latest.title}</h2>
              <p className="mt-4 whitespace-pre-wrap leading-8 text-muted">{latest.body}</p>
            </div>
          </article>}
          {posts.length > 1 && <div className="grid gap-4 md:grid-cols-2">
            {posts.slice(1).map((p) => (
              <article key={p.id} className="card space-y-3">
                {p.imageMime && <img src={`/api/news/${p.id}/image`} alt={`รูปประกอบข่าว ${p.title}`} className="aspect-video w-full rounded-xl border border-white/10 object-cover" />}
                <time dateTime={p.createdAt.toISOString()} className="inline-flex rounded-full bg-white/5 px-3 py-1 text-xs text-gold">
                  {p.createdAt.toLocaleDateString("th-TH", { dateStyle: "long", timeZone: "Asia/Bangkok" })}
                </time>
                <h2 className="text-xl font-bold leading-snug">{p.title}</h2>
                <p className="whitespace-pre-wrap leading-7 text-muted">{p.body}</p>
              </article>
            ))}
          </div>}
        </section>}
      </div>
    </main>
  );
}
