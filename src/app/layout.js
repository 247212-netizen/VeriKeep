import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], weight: ["600", "700", "800"] });

export const metadata = {
  title: { default: "VeriKeep – Smart Digital Warranty & Product Care", template: "%s · VeriKeep" },
  description:
    "Register products, keep digital warranty cards, track expiry dates, submit warranty claims and request repairs in one secure place.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
