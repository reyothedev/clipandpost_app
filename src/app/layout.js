import { Geist, Geist_Mono } from "next/font/google";
import "../styles/globals.scss";
import Header from "@/components/layout/Header/Header";
import Footer from "@/components/layout/Footer/Footer";
import FONTS from "@/styles/fonts";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "ClipAndPost — Instagram Testing Console",
  description: "Testing application for Instagram connection and video publishing.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <Header />
        <main style={{ flex: 1 }} className={FONTS.font1}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
