import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const product = await db.product.findUnique({
    where: { id: (await params).id },
    select: { active: true, imageMime: true, imageData: true },
  });
  if (!product?.imageMime || !product.imageData) return new Response(null, { status: 404 });
  if (!product.active && (await getUser())?.role !== "ADMIN") return new Response(null, { status: 404 });
  return new Response(new Uint8Array(product.imageData), {
    headers: { "Content-Type": product.imageMime, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" },
  });
}