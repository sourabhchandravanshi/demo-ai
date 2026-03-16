import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ClerkProvider, SignInButton, SignUpButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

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
        <ClerkProvider>
          <header className="absolute top-0 right-0 p-6 flex justify-end gap-4 z-50">
            <SignedOut>
              <SignInButton mode="modal">
                <button className="text-sm font-semibold text-gray-300 hover:text-white transition-colors">Sign In</button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="text-sm font-semibold bg-white text-black px-4 py-2 rounded-full hover:bg-gray-200 transition-colors">Sign Up</button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <UserButton />
            </SignedIn>
          </header>
          <ThemeProvider>{children}</ThemeProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
