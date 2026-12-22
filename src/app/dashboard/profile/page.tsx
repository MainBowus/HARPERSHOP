import { redirect } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { changePassword, updateProfile } from "@/lib/actions";
import { createLinkCode } from "@/lib/link-actions";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

export default async function Profile() {
  const user = await getUser();
  if (!user) redirect("/login");
  const row = await db.user.findUniqueOrThrow({ where: { id: user.id }, select: { minecraftName: true, minecraftUuid: true, linkCode: true, linkExpires: true } });
  const code = row.linkExpires && row.linkExpires > new Date() ? row.linkCode : null;
  return (
    <>
      <ActionForm title="โปรไฟล์" button="บันทึกโปรไฟล์" action={updateProfile} fields={[
        { name: "username", label: "ชื่อผู้ใช้", value: user.username },
        { name: "minecraftName", label: "ชื่อใน Minecraft", value: row.minecraftName ?? "" },
      ]} />
      <ActionForm title="รหัสผ่าน" button="เปลี่ยนรหัสผ่าน" action={changePassword} fields={[
        { name: "current", label: "รหัสผ่านปัจจุบัน", type: "password" },
        { name: "next", label: "รหัสผ่านใหม่", type: "password" },
      ]} />
      <div className="card space-y-3">
        <h2 className="text-xl font-bold">ยืนยันบัญชี Minecraft</h2>
        {row.minecraftUuid ? <p className="text-green-400">เชื่อมแล้ว: {row.minecraftName}</p> : <>
          {code && <p>พิมพ์ในเกม <code className="text-2xl text-gold">/link {code}</code> ภายใน 10 นาที</p>}
          <form action={createLinkCode}><button className="rounded-full border border-accent px-5 py-2">สร้างรหัสเชื่อมบัญชี</button></form>
          <p className="text-sm text-muted">ต้องติดตั้งปลั๊กอินในเซิร์ฟเวอร์ก่อน จึงจะใช้รหัสนี้ได้</p>
        </>}
      </div>
    </>
  );
}
