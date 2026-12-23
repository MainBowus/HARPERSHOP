import { db } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const post = await db.post.findUnique({
    where: { id: (await params).id },
    select: { imageMime: true, imageData: true },
  });
  if (!post?.imageMime || !post.imageData) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(post.imageData), {
    headers: {
      "Content-Type": post.imageMime,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
    },
  });
}
