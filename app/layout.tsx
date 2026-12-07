import type { Metadata } from "next";
import {
  Changa,
  IBM_Plex_Mono,
  IBM_Plex_Sans_Arabic,
} from "next/font/google";
import "./globals.css";

const changa = Changa({
  variable: "--font-display",
  subsets: ["arabic", "latin"],
  weight: ["500", "700", "800"],
});

const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-mono-tech",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "مَدارج — تطبيق بودكاست صوتي مستقل بلا خوارزمية",
  description:
    "طابور استماع صوتي مستقل يرتّب الحلقات بامتداد موجتها ومدّتها، بلا توصيات آلية ولا بطاقات متشابهة.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${changa.variable} ${plexArabic.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-turmeric text-cacao font-sans selection:bg-annatto selection:text-coconut overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
