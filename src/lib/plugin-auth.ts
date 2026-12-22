import { timingSafeEqual } from "node:crypto";

export function isPlugin(req: Request) {
  const key = process.env.PLUGIN_API_KEY ?? "";
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${key}`);
  return key.length >= 32 && given.length === want.length && timingSafeEqual(given, want);
}
