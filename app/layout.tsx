import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  title: 'COBAEM ListAssist',
  description: 'Seguimiento de asistencia simplificado.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Onest:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased bg-background flex flex-col min-h-screen">
        <div className="flex-grow">{children}</div>
        <Toaster />
        <footer className="text-center p-4 text-muted-foreground text-sm print-hidden">
          Desarrollo de Edwing Arias para COBAEM
        </footer>
      </body>
    </html>
  );
}
