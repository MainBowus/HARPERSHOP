import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { getUser } from "@/lib/session";

export default async function Page({ searchParams }: { searchParams: Promise<{ verified?: string }> }) {
  if (await getUser()) redirect("/dashboard");
  const { verified } = await searchParams;
  const notice = verified === "success"
    ? "ยืนยันอีเมลสำเร็จแล้ว เข้าสู่ระบบได้เลย"
    : verified === "invalid" ? "ลิงก์ยืนยันไม่ถูกต้องหรือหมดอายุแล้ว" : undefined;
  return <AuthForm mode="login" notice={notice} />;
}
