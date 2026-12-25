import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { adjustBalance, deleteMember, toggleRole } from "@/lib/member-actions";
import { ConfirmActionForm } from "@/components/ConfirmActionForm";
import { getUser } from "@/lib/session";

const input = "rounded-lg border border-white/15 bg-white/5 px-3 py-2";

export default async function Members({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const admin = await getUser();
  if (admin?.role !== "ADMIN") redirect("/dashboard");
  const q = (await searchParams).q?.trim() ?? "";
  const users = await db.user.findMany({
    where: q ? { OR: [{ username: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] } : {},
    select: { id: true, username: true, email: true, emailVerified: true, role: true, balance: true, minecraftName: true },
    orderBy: { createdAt: "desc" }, take: 50,
  });
  return (
    <>
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">สมาชิก</h1>
        <p className="text-sm text-muted">ค้นหาสมาชิกด้วยชื่อหรืออีเมล แสดงสูงสุด 50 รายการล่าสุด</p>
      </header>
      <form className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="member-search">ค้นหาชื่อหรืออีเมล</label>
        <input id="member-search" name="q" defaultValue={q} placeholder="ค้นหาชื่อหรืออีเมล" className={`${input} min-w-0 flex-1`} />
        <button className="rounded-full border border-accent/60 px-5 py-2 hover:bg-accent/10">ค้นหา</button>
      </form>
      {users.length === 0 && <p className="card text-center text-muted">{q ? "ไม่พบสมาชิกที่ตรงกับคำค้นหา" : "ยังไม่มีสมาชิก"}</p>}
      {users.map((u) => (
        <div key={u.id} className="card space-y-3">
          <p><b>{u.username}</b> · {u.role} · <span className="text-gold">{u.balance.toLocaleString()} บาท</span> · <span className={u.emailVerified ? "text-emerald-300" : "text-red-300"}>{u.emailVerified ? "ยืนยันอีเมลแล้ว" : "ยังไม่ยืนยันอีเมล"}</span></p>
          <p className="break-all text-sm text-muted">{u.email} · ในเกม: {u.minecraftName ?? "ยังไม่ระบุ"}</p>
          <ConfirmActionForm
            action={adjustBalance}
            title="ยืนยันการปรับยอด"
            description="ตรวจสอบจำนวนเงินและเหตุผลให้ถูกต้อง การปรับยอดจะบันทึกลงประวัติกระเป๋าเงิน"
            confirmLabel="ยืนยันปรับยอด"
            trigger={<span className="rounded-full bg-gold px-5 py-2 font-bold text-black">ปรับยอด</span>}
          >
            <input type="hidden" name="id" value={u.id} />
            <div className="mb-3 flex flex-wrap gap-2">
              <input name="amount" type="number" required placeholder="+100 หรือ -100" className={input} />
              <input name="reason" required maxLength={100} placeholder="เหตุผล" className={input} />
            </div>
          </ConfirmActionForm>
          {u.id !== admin.id && (
            <div className="flex flex-wrap gap-4">
              <ConfirmActionForm
                action={toggleRole}
                title={u.role === "ADMIN" ? "ถอดสิทธิ์ผู้ดูแลระบบ" : "ให้สิทธิ์ผู้ดูแลระบบ"}
                description={u.role === "ADMIN" ? `ยืนยันถอดสิทธิ์ Admin ของ ${u.username}?` : `ยืนยันให้ ${u.username} เข้าถึงระบบผู้ดูแลและจัดการข้อมูลสมาชิก?`}
                confirmLabel={u.role === "ADMIN" ? "ยืนยันถอดสิทธิ์" : "ยืนยันให้สิทธิ์"}
                trigger={<span className="text-sm text-gold">{u.role === "ADMIN" ? "ถอดสิทธิ์ Admin" : "ให้สิทธิ์ Admin"}</span>}
              >
                <input type="hidden" name="id" value={u.id} />
              </ConfirmActionForm>
              <ConfirmActionForm
                action={deleteMember}
                title="ลบสมาชิกถาวร"
                description={`บัญชี ${u.username} และข้อมูลคำสั่งซื้อ สลิป เติมเงิน และประวัติกระเป๋าจะถูกลบ การดำเนินการนี้ย้อนกลับไม่ได้`}
                confirmLabel="ลบสมาชิกถาวร"
                trigger={<span className="text-sm text-red-300">ลบสมาชิก</span>}
              >
                <input type="hidden" name="id" value={u.id} />
              </ConfirmActionForm>
            </div>
          )}
        </div>
      ))}
    </>
  );
}
