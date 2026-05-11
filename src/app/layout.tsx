import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { TopNav } from "@/components/TopNav";
import { AppShell } from "@/components/AppShell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Guardian AI — Dashboard",
  description: "AI moderation & risk intelligence dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white">
        <AppShell>
          <TopNav />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-[color-mix(in_oklab,var(--ga-navy)_35%,white)] bg-ga-navy text-white">
            <div className="mx-auto w-full max-w-7xl px-4 py-6 text-xs text-white/80">
              © {new Date().getFullYear()} Guardian AI. Trust & Safety console.
            </div>
          </footer>
        </AppShell>
      </body>
    </html>
  );
}
