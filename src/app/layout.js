import { Geist, Geist_Mono } from "next/font/google";
import "../styles/globals.scss";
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
  title: "ClipAndPost — Video Clipping, Publishing & DM Automation",
  description: "Turn videos into Reels, schedule Instagram posts, and automate DM engagement.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <main style={{ flex: 1 }} className={FONTS.font1}>
          {children}
        </main>
      </body>
    </html>
  );
}
