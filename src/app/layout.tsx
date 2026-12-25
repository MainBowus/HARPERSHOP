import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Harperfun | Minecraft MMO Server",
  description: "Minecraft MMO Open World พร้อมโหมด Survival",
  icons: {
    icon: "/mcserver.jpg",
    apple: "/mcserver.jpg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;700&family=JetBrains+Mono:wght@400;700&family=Noto+Sans+Thai:wght@400;700&display=swap" />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
