import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Providers from './providers';

const inter = Inter({ subsets: ['latin'] });

const title = 'TIET Thrift | Buy and Sell Second-Hand at Thapar University';
const description =
  'A student marketplace for Thapar University. Buy and sell used books, furniture, clothes and sports gear on campus, and chat with the seller on WhatsApp.';

export const metadata: Metadata = {
  metadataBase: new URL('https://tiet-thrift.vercel.app'),
  title,
  description,
  authors: [{ name: 'Bhavishya Singla', url: 'https://bhavishyasingla.com' }],
  alternates: { canonical: '/' },
  openGraph: { title, description, url: '/', siteName: 'TIET Thrift', type: 'website', images: [{ url: '/og.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/og.jpg'] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <main className="min-h-screen bg-gray-50">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
