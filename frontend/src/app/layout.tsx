import type { Metadata } from 'next';
import { Cinzel, Noto_Sans_Thai } from 'next/font/google';
import './globals.css';
import AuthProvider from '@/components/AuthProvider';
import Nav from '@/components/Nav';

const display = Cinzel({ subsets: ['latin'], weight: ['500', '700'], variable: '--font-display' });
const body = Noto_Sans_Thai({ subsets: ['thai', 'latin'], weight: ['400', '600'], variable: '--font-body' });

export const metadata: Metadata = {
  title: 'HARPERFUN — เติมเงินและร้านค้า',
  description: 'ร้านค้าและระบบเติมเงินสำหรับเซิร์ฟเวอร์ Minecraft HARPERFUN',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={`${display.variable} ${body.variable}`}>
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
