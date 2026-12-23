import { db } from "@/lib/db";
import { isPlugin } from "@/lib/plugin-auth";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Plugin ใน Minecraft เรียกด้วย UUID เพื่ออ่านข้อมูลบัญชีสาธารณะที่จำเป็นต่อเกม
export async function POST(req: Request) {
  if (!isPlugin(req)) return Response.json({ error: "unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { uuid?: unknown } | null;
  const uuid = body?.uuid;
  if (typeof uuid !== "string" || !UUID_PATTERN.test(uuid)) {
    return Response.json({ error: "bad request" }, { status: 400 });
  }

  const user = await db.user.findUnique({
    where: { minecraftUuid: uuid.toLowerCase() },
    select: { username: true, role: true, minecraftName: true, balance: true },
  });

  if (!user) return Response.json({ error: "not linked" }, { status: 404 });

  return Response.json({
    linked: true,
    username: user.username,
    minecraftName: user.minecraftName,
    role: user.role,
    balance: user.balance,
  }, {
    headers: { "Cache-Control": "no-store" },
  });
}
