import { db } from "@/lib/db";
import { isPlugin } from "@/lib/plugin-auth";

// ปลั๊กอินในเซิร์ฟเรียกเมื่อผู้เล่นพิมพ์รหัสในเกม
export async function POST(req: Request) {
  if (!isPlugin(req)) return Response.json({ error: "unauthorized" }, { status: 401 });

  const { code, uuid, name } = (await req.json().catch(() => null)) ?? {};
  if (typeof code !== "string" || !/^[0-9a-f-]{36}$/i.test(uuid) || !/^[a-zA-Z0-9_]{3,16}$/.test(name))
    return Response.json({ error: "bad request" }, { status: 400 });
  try {
    const r = await db.user.updateMany({
      where: { linkCode: code.toUpperCase(), linkExpires: { gt: new Date() } },
      data: { minecraftUuid: uuid.toLowerCase(), minecraftName: name, linkCode: null, linkExpires: null },
    });
    return r.count ? Response.json({ ok: true }) : Response.json({ error: "invalid code" }, { status: 404 });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return Response.json({ error: "already linked" }, { status: 409 });
    throw e;
  }
}
