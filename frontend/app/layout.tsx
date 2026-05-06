import "./global.css";
import "./styles/foundation.css";
import "./styles/marketing.css";
import "./styles/dashboard.css";
import "./styles/effects.css";
import "./styles/toast.css";
import "./styles/auth-otp.css";
import type { Metadata } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import SiteNav from "@/components/SiteNav";
import Breadcrumbs from "@/components/Breadcrumbs";
import SiteFooter from "@/components/SiteFooter";
import { ToastProvider } from "@/components/Toast";
import DelayedSecurityPrompt from "@/components/DelayedSecurityPrompt";

const bodyFont = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
});

const displayFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "avenir: job comes true",
  description: "AI-powered resume troubleshooting and skill-to-job matching portal"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${bodyFont.variable} ${displayFont.variable}`}>
        <ToastProvider>
          <SiteNav />
          <Breadcrumbs />
          <div>{children}</div>
          <DelayedSecurityPrompt />
          <SiteFooter />
        </ToastProvider>
      </body>
    </html>
  );
}
