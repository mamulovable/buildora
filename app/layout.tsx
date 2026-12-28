import "./globals.css";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";

import { UpgradeDialogProvider } from "@/components/billing/upgrade-dialog";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/lib/auth-client";
import { siteUrl } from "@/lib/site";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "BuildDora — Lovable for iOS & Android mobile apps",
  description:
    "Prompt to a multi-screen mobile app, switch Light & Dark themes, test in a live phone preview, connect a cloud backend, and publish in minutes. Built-in AI website builder included.",
  openGraph: {
    title: "BuildDora — Lovable for iOS & Android mobile apps",
    description:
      "AI Mobile App & Website Studio for iOS, Android & Web. Multi-screen canvas, live phone preview, Cloud Backend, Code Export & Publish.",
    siteName: "BuildDora",
  },
  twitter: {
    card: "summary_large_image",
    title: "BuildDora — Lovable for iOS & Android mobile apps",
    description:
      "Prompt to a multi-screen mobile app, switch themes, preview live, connect a backend, and publish — plus a built-in AI website builder.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} scroll-smooth`} suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <AuthProvider>
            <UpgradeDialogProvider>{children}</UpgradeDialogProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
