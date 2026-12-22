import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

export async function GET() {
  const u = await getUser();
  const row = u && (await db.user.findUnique({ where: { id: u.id }, select: { minecraftName: true, balance: true } }));
  return Response.json(u ? { username: u.username, role: u.role, mc: row?.minecraftName ?? null, balance: row?.balance ?? 0 } : null, {
    headers: { "Cache-Control": "no-store" },
  });
}
