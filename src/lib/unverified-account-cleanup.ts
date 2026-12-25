import "server-only";
import { db } from "./db";

const ACCOUNT_RETENTION_MS = 24 * 60 * 60 * 1000;

export async function cleanupExpiredUnverifiedAccounts() {
  const expiresBefore = new Date(Date.now() - ACCOUNT_RETENTION_MS);

  return db.$transaction(async (tx) => {
    const expired = await tx.user.findMany({
      where: { emailVerified: false, createdAt: { lt: expiresBefore } },
      select: { id: true },
    });
    const userIds = expired.map((user) => user.id);
    if (userIds.length === 0) return 0;

    await tx.emailVerificationToken.deleteMany({ where: { userId: { in: userIds } } });
    await tx.passwordResetToken.deleteMany({ where: { userId: { in: userIds } } });
    const deleted = await tx.user.deleteMany({
      where: { id: { in: userIds }, emailVerified: false, createdAt: { lt: expiresBefore } },
    });
    return deleted.count;
  });
}