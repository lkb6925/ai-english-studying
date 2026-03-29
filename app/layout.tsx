import type { Metadata } from 'next';

import './globals.css';

export const metadata: Metadata = {
  title: 'Tap & Know',
  description: 'AI-powered English reading and vocabulary gamification tool',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
