import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  weight: ['100', '200', '300', '400', '500'],
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
  weight: ['300', '400', '500', '600'],
});

export const metadata: Metadata = {
  title: 'Sony WH‑1000XM6 — Precision Engineered Sound',
  description:
    'Experience the WH‑1000XM6 like never before. A cinematic scroll journey through world-class acoustic engineering, reimagined.',
  openGraph: {
    title: 'Sony WH‑1000XM6 — Precision Engineered Sound',
    description: 'Cinematic scroll-driven product experience.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="antialiased bg-[#0b0b0d] text-white overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
