import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

export default async function Dashboard() {
  const user = await getUser();
  if (!user) redirect("/login");
  const row = await db.user.findUniqueOrThrow({ where: { id: user.id }, select: { minecraftName: true, createdAt: true } });
  const items = [
    ["อีเมล", user.email],
    ["สิทธิ์", user.role],
    ["ชื่อใน Minecraft (ยังไม่ยืนยัน)", row.minecraftName ?? "ยังไม่ได้ระบุ"],
    ["สมัครเมื่อ", row.createdAt.toLocaleDateString("th-TH", { dateStyle: "long", timeZone: "Asia/Bangkok" })],
  ];
  return (
    <>
      <h1 className="text-3xl font-bold">สวัสดี {user.username}</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map(([k, v]) => <div key={k} className="card"><p className="text-sm text-muted">{k}</p><p className="mt-1 break-all font-bold">{v}</p></div>)}
      </div>
    </>
  );
}
