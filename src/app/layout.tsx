import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { STORE_CONFIG } from "@/constants";
import { StoreProvider } from "@/redux/provider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: `${STORE_CONFIG.brandName} — ${STORE_CONFIG.brandTagline}`,
    template: `%s | ${STORE_CONFIG.brandName}`,
  },
  description:
    "GoodsNeverDeliver — modern physical and digital marketplace for electronics, home, fashion, books, software, and gift cards.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <StoreProvider>
          {children}
          <Toaster position="bottom-right" richColors />
        </StoreProvider>
      </body>
    </html>
  );
}
