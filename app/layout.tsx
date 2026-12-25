import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";

import "./globals.css";
import { FeastFlowAssistant } from "@/components/ai/feastflow-assistant";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";

const bodyFont = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const headingFont = Fraunces({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FeastFlow | Catering for Every Celebration",
  description:
    "FeastFlow connects customers with trusted catering partners. Explore curated packages, plan your event, and book with confidence.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", bodyFont.variable, headingFont.variable)}
    >
      <body>
        <ThemeProvider defaultTheme="light" enableSystem={false}>
          <SiteNavbar />
          {children}
          <SiteFooter />
          <FeastFlowAssistant />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
