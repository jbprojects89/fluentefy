import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { AppNav } from "@/components/AppNav";
import { ShellMain } from "@/components/ShellMain";
import { THEME_SCRIPT } from "@/components/ThemeToggle";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Fluently · idiomas do zero à fluência", template: "%s · Fluently" },
  description: "Inglês, espanhol, francês, italiano, alemão, japonês, coreano e mandarim: curso, flashcards, tutor de IA, vídeos de conversação e simulados num só app.",
  applicationName: "Fluently",
  appleWebApp: { capable: true, title: "Fluently", statusBarStyle: "default" },
  icons: { apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafaf9" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full bg-bg font-sans text-ink">
        <AppNav />
        <ShellMain>{children}</ShellMain>
      </body>
    </html>
  );
}
