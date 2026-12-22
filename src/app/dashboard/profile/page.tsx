import { redirect } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { changePassword, updateProfile } from "@/lib/actions";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

export default async function Profile() {
  const user = await getUser();
  if (!user) redirect("/login");
  const row = await db.user.findUniqueOrThrow({ where: { id: user.id }, select: { minecraftName: true } });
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
    </>
  );
}
