import { Cormorant_Garamond, EB_Garamond, Oswald, Special_Elite } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";
import SiteNav from "./components/SiteNav";
import SiteFooter from "./components/SiteFooter";
import MusicDock from "./components/music/MusicDock";

const serif = EB_Garamond({ subsets: ["latin"], variable: "--font-serif", style: ["normal", "italic"] });
const display = Cormorant_Garamond({ subsets: ["latin"], variable: "--font-display", weight: ["400", "500", "600"], style: ["normal", "italic"] });
const condensed = Oswald({ subsets: ["latin"], variable: "--font-condensed", weight: ["500", "700"] });
const type = Special_Elite({ subsets: ["latin"], variable: "--font-type", weight: "400" });

export const metadata = {
  title: "ruslana korolov",
  description: "engineer, painter, traveler — the blog of ruslana korolov",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${serif.variable} ${display.variable} ${condensed.variable} ${type.variable}`}>
      <body className="grain font-serif">
        <SiteNav />
        {children}
        <SiteFooter />
        <MusicDock />
        <Analytics />
      </body>
    </html>
  );
}
