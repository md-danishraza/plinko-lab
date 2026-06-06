// app/layout.tsx (updated)
import type { Metadata } from "next";
import { Montserrat, Lora, Space_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import "./globals.css";

const fontSans = Montserrat({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const fontSerif = Lora({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const fontMono = Space_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Plinko Lab | Provably-Fair Plinko Game",
  description: "Experience provably-fair Plinko with deterministic outcomes, smooth animations, and complete verifiability.",
  keywords: ["plinko", "provably-fair", "crypto game", "deterministic RNG"],
  authors: [{ name: "Daphnis Labs Intern" }],
  openGraph: {
    title: "Plinko Lab - Provably-Fair Plinko Game",
    description: "Drop the ball, watch it bounce, and verify every outcome.",
    type: "website",
    locale: "en_US",
    siteName: "Plinko Lab",
  },
  twitter: {
    card: "summary_large_image",
    title: "Plinko Lab - Provably-Fair Plinko Game",
    description: "Drop the ball, watch it bounce, and verify every outcome.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${fontSans.variable} ${fontSerif.variable} ${fontMono.variable} antialiased`}
      >
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}