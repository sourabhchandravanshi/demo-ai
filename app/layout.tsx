import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "demo exp — AI Video Sales Agent for B2B SaaS",
  description:
    "Replace 'Book a Demo' with an instant AI-powered demo available 24/7. Convert more leads with personalized AI video demos for your B2B SaaS product.",
  keywords: [
    "AI demo",
    "sales automation",
    "B2B SaaS",
    "video sales agent",
    "lead qualification",
    "product demo",
  ],
  openGraph: {
    title: "demo exp — AI Video Sales Agent for B2B SaaS",
    description:
      "Replace 'Book a Demo' with an instant AI demo. 24/7 personalized video demos for B2B SaaS.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
