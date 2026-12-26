import type { Metadata } from "next";
import { Figtree, Gabarito } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import "leaflet/dist/leaflet.css";
import "./globals.css";

const body = Figtree({ subsets: ["latin"], variable: "--body" });
const display = Gabarito({ subsets: ["latin"], variable: "--display" });

export const metadata: Metadata = {
  title: { default: "Saltline Stays", template: "%s | Saltline Stays" },
  description: "Book sample homes on the Oregon coast: search by date, compare on a map and check out in demo mode.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <header className="top"><Link href="/" className="logo">Saltline Stays</Link><nav><Link href="/#homes">Homes</Link><Link href="/#coast">The coast</Link><Link href="/#how">How booking works</Link><Link href="/#search" className="primary">Find a stay</Link></nav></header>
        <main id="main">{children}</main>
        <footer><p className="logo">Saltline Stays</p><p>A portfolio project. The homes, prices and bookings are made up, and no payments are taken. The opening photo of Cannon Beach is by <a href="https://unsplash.com/photos/brown-cliff-near-beach-J8ySAkyXkmk">Dave Hoefler</a> on Unsplash. Photos of the homes show other places, and each home’s page credits the photographers.</p></footer>
      </body>
    </html>
  );
}
