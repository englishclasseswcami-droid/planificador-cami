import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Fraunces } from "next/font/google";
import { RecoveryRedirect } from "@/components/recovery-redirect";
import "./globals.css";

const outfit = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Planner de Cami",
  description: "Calendario de contenido para TikTok e Instagram.",
  applicationName: "Planner de Cami",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "Planner de Cami", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#f6f3ec",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${outfit.variable} ${fraunces.variable} h-full`}>
      <body className="min-h-full bg-background font-sans text-foreground antialiased">
        <RecoveryRedirect />
        {children}
      </body>
    </html>
  );
}
