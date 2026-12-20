import Link from 'next/link';

export default function NewsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1 className="font-display text-3xl">ข่าวสารและประกาศ</h1>
      <article className="panel p-6">
        <p className="text-sm text-gold-soft">ประกาศ</p>
        <h2 className="mt-1 font-display text-2xl">ยินดีต้อนรับสู่ HARPERFUN</h2>
        <p className="mt-3 text-mute">
          เชื่อมบัญชี Minecraft ผ่านรหัส /link จากในเกม จากนั้นเติมเงินและเลือกสินค้าจากร้านค้าได้ทันที
        </p>
        <Link href="/shop" className="btn-gold mt-5">เข้าร้านค้า</Link>
      </article>
    </div>
  );
}
