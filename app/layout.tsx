import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { DataProvider } from '@/lib/data-context';
import { Toaster } from '@/components/ui/toaster';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'TriTrack - Triathlon Training Tracker',
  description: 'Track your triathlon training sessions and progress',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <DataProvider>
          {children}
          <Toaster />
        </DataProvider>
      </body>
    </html>
  );
}
