import { redirect } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { createPost, deletePost } from "@/lib/actions";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

export default async function Admin() {
  if ((await getUser())?.role !== "ADMIN") redirect("/dashboard");
  const posts = await db.post.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">ข่าวสาร</h1>
        <p className="text-sm text-muted">ประกาศข่าวที่จะแสดงบนหน้าเว็บ และจัดการโพสต์ที่เผยแพร่แล้ว</p>
      </header>
      <ActionForm title="เขียนข่าว" button="โพสต์ข่าว" action={createPost} fields={[
        { name: "title", label: "หัวข้อ", maxLength: 120 }, { name: "body", label: "เนื้อหา", type: "textarea", maxLength: 5000 },
      ]} />
      {!posts.length && <p className="card text-center text-muted">ยังไม่มีข่าวที่เผยแพร่</p>}
      {posts.map((p) => (
        <form key={p.id} action={deletePost} className="card flex justify-between gap-4">
          <span>{p.title}</span><input type="hidden" name="id" value={p.id} />
          <button className="text-red-400">ลบข่าว</button>
        </form>
      ))}
    </>
  );
}
