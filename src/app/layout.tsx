import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/components/cart-provider";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "আমার দোকান — ঘরে বসে কেনাকাটা",
  description:
    "বাংলাদেশের একটি আধুনিক অনলাইন দোকান। পছন্দের পণ্য অর্ডার করুন — অনলাইন পেমেন্ট ও ক্যাশ অন ডেলিভারি, দুটোই আছে।",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f766e",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <CartProvider>
          <SiteHeader />
          <main className="container">{children}</main>
          <footer className="site-footer">
            <div className="container">
              আমার দোকান © ২০২৬ · ভালোবাসা দিয়ে তৈরি 🤍 · <a href="/admin">অ্যাডমিন</a>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
