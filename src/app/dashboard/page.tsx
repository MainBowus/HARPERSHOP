import { redirect } from "next/navigation";
import { logout } from "@/lib/auth-actions";
import { getUser } from "@/lib/session";

export default async function Dashboard() {
  const user = await getUser();
  if (!user) redirect("/login");
  return (
    <main className="dots flex min-h-svh items-center justify-center px-4">
      <div className="card w-full max-w-sm space-y-3">
        <h1 className="text-2xl font-bold">สวัสดี {user.username}</h1>
        <p className="text-muted">{user.email}</p>
        <p className="text-muted">สิทธิ์: {user.role}</p>
        <form action={logout}><button className="rounded-full border border-accent px-6 py-2">ออกจากระบบ</button></form>
      </div>
    </main>
  );
}
