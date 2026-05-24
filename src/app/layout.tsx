import type { Metadata } from "next";
import { Inter, IBM_Plex_Serif } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/app-shell";
import { ReviewStoreProvider } from "@/components/review-store";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const plexSerif = IBM_Plex_Serif({
  variable: "--font-plex-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "RegMap AI · RDTII Compliance Navigator",
  description:
    "AI-powered legal compliance platform mapping domestic regulations to the UN RDTII v2.1 framework.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plexSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <ReviewStoreProvider>
          <AppShell>{children}</AppShell>
        </ReviewStoreProvider>
      </body>
    </html>
  );
}
