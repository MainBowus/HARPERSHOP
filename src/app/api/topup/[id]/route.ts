import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return new Response(null, { status: 401 });
  const t = await db.topup.findUnique({ where: { id: (await params).id } });
  if (!t || (user.role !== "ADMIN" && t.userId !== user.id)) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(t.data), {
    headers: { "Content-Type": t.mime, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" },
  });
}
