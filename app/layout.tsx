import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import LocaleProvider from "@/components/LocaleProvider";
import LanguageToggle from "@/components/LanguageToggle";

export const metadata: Metadata = {
  formatDetection: { telephone: false, date: false, email: false, address: false },
  title: {
    default: "Inkwell — Ideas worth reading, written in plain text",
    template: "%s | Inkwell",
  },
  description:
    "A minimal blog platform for writers who think in markdown. Discover long-form essays, technical deep-dives, and creative writing.",
  openGraph: {
    type: "website",
    siteName: "Inkwell",
    title: "Inkwell — Ideas worth reading, written in plain text",
    description:
      "A minimal blog platform for writers who think in markdown. Discover long-form essays, technical deep-dives, and creative writing.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Inkwell",
    description:
      "A minimal blog platform for writers who think in markdown.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <LocaleProvider>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <LanguageToggle />
        </LocaleProvider>
      </body>
    </html>
  );
}