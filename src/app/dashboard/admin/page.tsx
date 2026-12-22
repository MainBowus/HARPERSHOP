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
      <ActionForm title="เขียนข่าว" button="โพสต์ข่าว" action={createPost} fields={[
        { name: "title", label: "หัวข้อ" }, { name: "body", label: "เนื้อหา", type: "textarea" },
      ]} />
      {posts.map((p) => (
        <form key={p.id} action={deletePost} className="card flex justify-between gap-4">
          <span>{p.title}</span><input type="hidden" name="id" value={p.id} />
          <button className="text-red-400">ลบข่าว</button>
        </form>
      ))}
    </>
  );
}
