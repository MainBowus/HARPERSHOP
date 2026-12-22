export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { retryPending } = await import("./lib/delivery");
  let busy = false;
  setInterval(async () => {
    if (busy) return;
    busy = true;
    try { await retryPending(); } catch (e) { console.error("delivery retry:", e); } finally { busy = false; }
  }, 60_000);
}
