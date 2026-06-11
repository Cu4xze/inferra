import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'INFERRA — Intelligent AI Gateway',
    template: '%s | INFERRA',
  },
  description:
    'The intelligent gateway and optimization layer between businesses and AI providers. Reduce AI costs by 30-70% while enhancing output quality and data privacy.',
  keywords: [
    'AI gateway',
    'API optimization',
    'prompt routing',
    'cost optimization',
    'AI governance',
    'LLM gateway',
  ],
  authors: [{ name: 'INFERRA Inc.' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'INFERRA',
    title: 'INFERRA — Intelligent AI Gateway',
    description:
      'Reduce AI operational costs by 30-70% while enhancing output quality and data privacy.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-surface-950 text-foreground">
        {children}
      </body>
    </html>
  );
}