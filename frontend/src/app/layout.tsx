import type { Metadata } from 'next';
import './globals.css';
import AuthProvider from '@/components/AuthProvider';
import Nav from '@/components/Nav';

export const metadata: Metadata = {
  title: 'HARPERFUN — เติมเงินและร้านค้า',
  description: 'ร้านค้าและระบบเติมเงินสำหรับเซิร์ฟเวอร์ Minecraft HARPERFUN',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>
        <AuthProvider>
          <Nav />
          <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
          <footer className="mx-auto max-w-6xl border-t border-edge px-4 py-6 text-sm text-mute">
            HARPERFUN Webshop — ไม่ใช่ผลิตภัณฑ์ของ Mojang หรือ Microsoft
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
