import { Poppins as FontPoppins } from "next/font/google";

export const Poppins = FontPoppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});

// Turbopack/Vercel build fix: avoid Saira next/font/google module-not-found
export const Saira = {
  className: Poppins.className,
  variable: "--font-saira",
};
