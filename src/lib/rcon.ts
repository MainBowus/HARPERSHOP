import net from "node:net";

// sent = คำสั่งถูกส่งออกไปแล้วหรือยัง ใช้ตัดสินว่าลองใหม่ได้อย่างปลอดภัยไหม
export class RconError extends Error {
  readonly sent: boolean;
  constructor(message: string, sent: boolean) { super(message); this.sent = sent; }
}

function packet(id: number, type: number, body: string) {
  const text = Buffer.from(body, "utf8");
  const b = Buffer.alloc(14 + text.length);
  b.writeInt32LE(10 + text.length, 0);
  b.writeInt32LE(id, 4);
  b.writeInt32LE(type, 8);
  text.copy(b, 12);
  return b;
}

export function rcon(command: string, o: { host: string; port: number; password: string; timeout?: number }) {
  return new Promise<string>((resolve, reject) => {
    let buf = Buffer.alloc(0), sent = false, settled = false;
    const socket = net.connect(o.port, o.host, () => socket.write(packet(1, 3, o.password)));
    const end = (err: string | null, body = "") => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      socket.destroy();
      if (err) reject(new RconError(err, sent)); else resolve(body);
    };
    const timer = setTimeout(() => end("หมดเวลารอเซิร์ฟเวอร์"), o.timeout ?? 8000);
    socket.on("error", (e) => end(e.message));
    socket.on("close", () => end("การเชื่อมต่อถูกปิด"));
    socket.on("data", (d: Buffer) => {
      buf = Buffer.concat([buf, d]);
      while (buf.length >= 4 && buf.length >= buf.readInt32LE(0) + 4) {
        const size = buf.readInt32LE(0), id = buf.readInt32LE(4), type = buf.readInt32LE(8);
        const body = buf.toString("utf8", 12, size + 2);
        buf = buf.subarray(size + 4);
        if (!sent) {
          if (id === -1) return end("รหัส RCON ไม่ถูกต้อง");
          if (type === 2) { sent = true; socket.write(packet(2, 2, command)); }
        } else if (id === 2) return end(null, body);
      }
    });
  });
}
