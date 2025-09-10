import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import './globals.css';
import './colors.css';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/components/auth-provider';

const poppins = Poppins({
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
});

export const metadata: Metadata = {
  title: 'MyaLphabet',
  description: 'The central hub for students, staff, and administrators.',
  icons: {
    icon: 'https://firebasestorage.googleapis.com/v0/b/myalphabet-beta1.firebasestorage.app/o/alphabet%20favicon.png?alt=media&token=5fbf5a05-3ba8-4cfa-b68d-7635f2a5b42f',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={poppins.className}>
        <AuthProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            {children}
            <Toaster />
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
