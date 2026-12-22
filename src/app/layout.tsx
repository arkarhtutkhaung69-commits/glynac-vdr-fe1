import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Springer Capital — Virtual Data Room',
  description: 'FE-1 Virtual Data Room Compliance Workspace',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
