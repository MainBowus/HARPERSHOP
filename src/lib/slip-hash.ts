import { createHash } from "node:crypto";
export const slipHash = (data: Uint8Array) => createHash("sha256").update(data).digest("hex");
