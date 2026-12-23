import { redirect } from "next/navigation";
import { DeleteNewsForm } from "@/components/DeleteNewsForm";
import { NewsPostForm } from "@/components/NewsPostForm";
import { createPost, updatePost } from "@/lib/actions";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

/* eslint-disable @next/next/no-img-element */
export default async function Admin() {
  if ((await getUser())?.role !== "ADMIN") redirect("/dashboard");
  const posts = await db.post.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, body: true, createdAt: true, imageMime: true },
  });
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-bold uppercase tracking-[.2em] text-accent">COMMUNITY UPDATES</p>
        <h1 className="text-3xl font-bold">จัดการข่าวสาร</h1>
        <p className="text-sm leading-6 text-muted">เผยแพร่ประกาศพร้อมรูปประกอบ แก้ไขเนื้อหา หรือลบข่าวที่ไม่ต้องการได้จากหน้านี้</p>
      </header>
      <section className="relative overflow-hidden rounded-3xl border border-accent/20 bg-[radial-gradient(ellipse_at_85%_0%,rgb(139_92_246/.18),transparent_50%),linear-gradient(145deg,rgb(255_255_255/.045),rgb(255_255_255/.015))] p-5 sm:p-7">
        <h2 className="mb-5 text-xl font-bold">เขียนข่าวใหม่</h2>
        <NewsPostForm action={createPost} />
      </section>
      {!posts.length && <p className="card text-center text-muted">ยังไม่มีข่าวที่เผยแพร่</p>}
      {posts.map((post) => (
        <article key={post.id} className="card grid gap-5 md:grid-cols-[12rem_minmax(0,1fr)]">
          {post.imageMime
            ? <img src={`/api/news/${post.id}/image`} alt={`รูปประกอบข่าว ${post.title}`} className="aspect-video w-full rounded-xl border border-white/10 object-cover md:aspect-[4/3]" />
            : <div className="grid aspect-video place-items-center rounded-xl border border-dashed border-white/15 bg-linear-to-br from-surface via-accent/10 to-gold/10 text-3xl text-gold md:aspect-[4/3]" aria-hidden="true">✦</div>}
          <div className="min-w-0">
            <time dateTime={post.createdAt.toISOString()} className="text-xs text-gold">
              {post.createdAt.toLocaleDateString("th-TH", { dateStyle: "long", timeZone: "Asia/Bangkok" })}
            </time>
            <h2 className="mt-1 break-words text-xl font-bold">{post.title}</h2>
            <p className="mt-2 line-clamp-2 whitespace-pre-wrap text-sm leading-6 text-muted">{post.body}</p>
            <details className="mt-4 rounded-xl border border-white/10 bg-black/10 p-4">
              <summary className="cursor-pointer font-semibold text-ink">แก้ไขข่าวนี้</summary>
              <div className="mt-4">
                <NewsPostForm
                  post={{ id: post.id, title: post.title, body: post.body, hasImage: Boolean(post.imageMime) }}
                  action={updatePost}
                />
              </div>
            </details>
            <div className="mt-4 flex justify-end">
              <DeleteNewsForm id={post.id} title={post.title} />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
