import type { Metadata } from "next";
import { DM_Mono, Inter, Manrope, Roboto } from "next/font/google";
import "./scrollcraft.css";
import "./globals.css";
import { ScrollCraftRuntime } from "@/components/scrollcraft-runtime";

const display = Roboto({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-roboto",
  display: "swap",
});

const heading = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const mono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "My Voice Is an Asset TV",
    template: "%s | My Voice Is an Asset TV",
  },
  description: "A platform amplifying the voices, stories and ideas of young people who are ready to make a difference.",
  applicationName: "My Voice Is an Asset TV",
  openGraph: {
    type: "website",
    siteName: "My Voice Is an Asset TV",
    title: "My Voice Is an Asset TV",
    description: "Where Voices Find Purpose and Stories Create Impact.",
  },
  twitter: {
    card: "summary_large_image",
    title: "My Voice Is an Asset TV",
    description: "Where Voices Find Purpose and Stories Create Impact.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${heading.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
        <ScrollCraftRuntime />
      </body>
    </html>
  );
}
