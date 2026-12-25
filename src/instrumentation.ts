export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { retryPending } = await import("./lib/delivery");
  let busy = false;
  setInterval(async () => {
    if (busy) return;
    busy = true;
    try { await retryPending(); } catch (e) { console.error("delivery retry:", e); } finally { busy = false; }
  }, 60_000);

  if (process.env.EMAIL_VERIFICATION_ENABLED !== "true") return;
  const { cleanupExpiredUnverifiedAccounts } = await import("./lib/unverified-account-cleanup");
  let cleanupBusy = false;
  const cleanup = async () => {
    if (cleanupBusy) return;
    cleanupBusy = true;
    try {
      const deleted = await cleanupExpiredUnverifiedAccounts();
      if (deleted > 0) console.info(`Removed ${deleted} unverified accounts older than 24 hours`);
    } catch (e) {
      console.error("unverified account cleanup:", e);
    } finally {
      cleanupBusy = false;
    }
  };
  void cleanup();
  setInterval(cleanup, 60_000);
}
