import type { Metadata } from 'next';
import './globals.css';

const appName = process.env.NEXT_PUBLIC_APP_NAME || 'CodeOrbit';
const description =
  'Learn to code, write, run, and understand programs in one place. 10-language online compiler, SQLite IDE, multi-file web playground, and step-by-step code visualizer.';

export const metadata: Metadata = {
  title: `${appName} — Learn to Code. Write. Run. Understand.`,
  description,
  openGraph: {
    title: `${appName} — Browser-Based Programming Workspace`,
    description,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${appName} — Learn to Code. Write. Run. Understand.`,
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
