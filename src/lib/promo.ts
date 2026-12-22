import { db } from "./db";

// rate เป็นเปอร์เซ็นต์: 100 = x1, 150 = x1.5
export async function currentRate() {
  const p = await db.promo.findUnique({ where: { id: 1 } });
  return p && p.endsAt > new Date() ? p.rate : 100;
}
