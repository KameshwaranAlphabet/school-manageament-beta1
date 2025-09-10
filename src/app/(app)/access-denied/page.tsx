
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ShieldAlert } from 'lucide-react';
import { Logo } from '@/components/logo';

export default function AccessDeniedPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 text-center">
       <div className="absolute inset-0 -z-10 h-full w-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] dark:bg-[radial-gradient(#ffffff20_1px,transparent_1px)]"></div>
        
        <div className="flex flex-col items-center justify-center">
            <ShieldAlert className="h-24 w-24 text-destructive/50" strokeWidth={1} />

            <h1 className="mt-8 text-4xl font-bold tracking-tighter text-destructive sm:text-6xl">
              Access Denied
            </h1>
            <p className="mt-4 max-w-md text-muted-foreground">
                Oops! It seems you do not have the necessary permissions to view this page. Please contact an administrator if you believe this is an error.
            </p>
            <Button asChild className="mt-8">
              <Link href="/dashboard">Return to Dashboard</Link>
            </Button>
        </div>
        <footer className="absolute bottom-6 flex items-center gap-2 text-sm text-muted-foreground">
            <Logo className="h-5 w-5" /> MyaLphabet
        </footer>
    </main>
  );
}
