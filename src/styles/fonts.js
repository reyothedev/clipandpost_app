import { Poppins as Font1, Oxanium as Font2, Inter } from "next/font/google";

const font1 = Font1({
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
  variable: "--font-primary",
});
const font2 = Font2({
  weight: ["200", "300", "400", "500", "600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-primary",
});
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const FONTS = {
  font1: font1.className,
  font2: font2.className,
  inter: inter.className,
  interVariable: inter.variable,
};

export default FONTS;
