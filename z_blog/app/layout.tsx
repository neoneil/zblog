import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import "./public-copy.css";
import "./tables.css";
import "./home-hero-theme.css";
import "./navigation-theme.css";
import "./typography-theme.css";
import "./brand-theme.css";
import Navbar from "@/components/site/navbar";
import Footer from "@/components/site/footer";
import PublicCopyProtection from "@/components/site/public-copy-protection";
import { Analytics } from "@vercel/analytics/next";
import { PreferencesProvider } from "@/components/site/preferences-provider";
import ReadingConsent from "@/features/billing/components/reading-consent";

export const metadata: Metadata = {
  title: {
    default: "星辰之巢",
    template: "%s | 星辰之巢",
  },
  description: "身处混沌，始终自有中心",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" data-theme="dark" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <PreferencesProvider>
          <ReadingConsent />
          <PublicCopyProtection />
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <div className="flex-1">{children}</div>
            <Footer />
          </div>
        </PreferencesProvider>

        <Analytics />
        <Script id="tawk-chat" strategy="afterInteractive">
          {`
            window.Tawk_API = window.Tawk_API || {};
            window.Tawk_LoadStart = new Date();
            (function () {
              var script = document.createElement("script");
              script.async = true;
              script.src = "https://embed.tawk.to/6b35adf29a1b67431c2c420f/1kb4quuvi";
              script.charset = "UTF-8";
              script.setAttribute("crossorigin", "*");
              document.head.appendChild(script);
            })();
          `}
        </Script>
      </body>
    </html>
  );
}
