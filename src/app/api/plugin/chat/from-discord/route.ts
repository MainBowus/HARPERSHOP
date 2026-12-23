import { rcon } from "@/lib/rcon";
import { isPlugin } from "@/lib/plugin-auth";

export async function POST(req: Request) {
  if (!isPlugin(req)) return Response.json({ error: "unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null) as { name?: unknown; message?: unknown } | null;
  if (typeof body?.name !== "string" || body.name.length < 1 || body.name.length > 32 || /[\r\n]/.test(body.name) ||
      typeof body.message !== "string" || body.message.length < 1 || body.message.length > 500 || /[\r\n]/.test(body.message)) {
    return Response.json({ error: "bad request" }, { status: 400 });
  }

  const host = process.env.MC_RCON_HOST;
  const password = process.env.MC_RCON_PASSWORD;
  const port = Number(process.env.MC_RCON_PORT) || 25575;
  if (!host || !password) return Response.json({ error: "rcon not configured" }, { status: 503 });

  try {
    const response = await rcon(`say [Discord] ${body.name}: ${body.message}`, { host, port, password, timeout: 8000 });
    return Response.json({ ok: true, response });
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 502 });
  }
}
