import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

export default async function Audit() {
  if ((await getUser())?.role !== "ADMIN") redirect("/dashboard");
  const logs = await db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  const users = await db.user.findMany({ where: { id: { in: logs.map((l) => l.adminId) } }, select: { id: true, username: true } });
  const names = new Map(users.map((u) => [u.id, u.username]));
  return (
    <section className="card space-y-4">
      <header>
        <h1 className="text-2xl font-bold">Audit Log</h1>
        <p className="mt-1 text-sm text-muted">บันทึกการกระทำของผู้ดูแลระบบ · 100 รายการล่าสุด</p>
      </header>
      {!logs.length ? <p className="text-sm text-muted">ยังไม่มีรายการบันทึก</p> : <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] text-left text-sm">
        <thead><tr className="text-muted"><th>เวลา</th><th>Admin</th><th>การกระทำ</th><th>เป้าหมาย</th></tr></thead>
        <tbody>{logs.map((l) => <tr key={l.id} className="border-t border-white/10"><td className="py-2 pr-3">{l.createdAt.toLocaleString("th-TH", { timeZone: "Asia/Bangkok" })}</td><td className="pr-3">{names.get(l.adminId) ?? l.adminId}</td><td className="pr-3">{l.action}</td><td className="break-all">{l.target}</td></tr>)}</tbody>
        </table>
      </div>}
    </section>
  );
}
