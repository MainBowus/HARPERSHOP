"use server";
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "./db";
import { getUser } from "./session";

export async function createLinkCode() {
  const user = await getUser();
  if (!user) redirect("/login");
  await db.user.update({
    where: { id: user.id },
    data: { linkCode: randomBytes(4).toString("hex").toUpperCase(), linkExpires: new Date(Date.now() + 10 * 60_000) },
  });
  revalidatePath("/dashboard/profile");
}
