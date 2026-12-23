import { isPlugin } from "@/lib/plugin-auth";
import { sendDiscordWebhook } from "@/lib/discord";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(req: Request) {
  if (!isPlugin(req)) return Response.json({ error: "unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null) as { uuid?: unknown; name?: unknown; message?: unknown } | null;
  if (typeof body?.uuid !== "string" || !UUID_PATTERN.test(body.uuid) ||
      typeof body.name !== "string" || !/^[a-zA-Z0-9_]{3,16}$/.test(body.name) ||
      typeof body.message !== "string" || body.message.length < 1 || body.message.length > 500 || /[\r\n]/.test(body.message)) {
    return Response.json({ error: "bad request" }, { status: 400 });
  }

  await sendDiscordWebhook("Minecraft Chat", body.message, [{ name: "ผู้เล่น", value: body.name, inline: true }]);
  return Response.json({ ok: true });
}
