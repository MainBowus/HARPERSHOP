import Link from "next/link";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function News() {
  const posts = await db.post.findMany({ orderBy: { createdAt: "desc" }, take: 20 });
  return (
    <main className="dots mx-auto min-h-svh max-w-3xl space-y-6 px-4 py-16">
      <Link href="/" className="text-muted hover:text-gold">กลับหน้าแรก</Link>
      <h1 className="text-4xl font-bold">ข่าวสารและประกาศ</h1>
      {posts.length === 0 && <p className="text-muted">ยังไม่มีข่าว</p>}
      {posts.map((p) => (
        <article key={p.id} className="card">
          <p className="text-sm text-gold">{p.createdAt.toLocaleDateString("th-TH", { dateStyle: "long", timeZone: "Asia/Bangkok" })}</p>
          <h2 className="my-2 text-2xl font-bold">{p.title}</h2>
          <p className="whitespace-pre-wrap leading-7 text-muted">{p.body}</p>
        </article>
      ))}
    </main>
  );
}
