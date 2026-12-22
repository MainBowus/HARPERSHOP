import { db } from "@/lib/db";
import { isPlugin } from "@/lib/plugin-auth";

export async function GET(req: Request) {
  if (!isPlugin(req)) return new Response(null, { status: 401 });
  const orders = await db.order.findMany({
    where: { status: "PAID", user: { minecraftUuid: { not: null } }, items: { every: { command: { not: "" } } } },
    include: { items: true, user: { select: { minecraftUuid: true } } },
    orderBy: { createdAt: "asc" },
    take: 100,
  });
  return Response.json(orders.map((o) => ({
    id: o.id,
    uuid: o.user.minecraftUuid,
    commands: o.items.flatMap((i) => Array<string>(i.qty).fill(i.command)),
  })));
}

export async function POST(req: Request) {
  if (!isPlugin(req)) return new Response(null, { status: 401 });
  const { id } = (await req.json().catch(() => null)) ?? {};
  if (typeof id !== "string") return new Response(null, { status: 400 });
  await db.order.updateMany({ where: { id, status: "PAID" }, data: { status: "DELIVERED" } });
  return Response.json({ ok: true });
}
