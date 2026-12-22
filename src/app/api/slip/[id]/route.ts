import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return new Response(null, { status: 401 });
  const { id } = await params;
  const slip = await db.slip.findUnique({ where: { orderId: id }, include: { order: true } });
  if (!slip || (user.role !== "ADMIN" && slip.order.userId !== user.id)) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(slip.data), {
    headers: { "Content-Type": slip.mime, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" },
  });
}
