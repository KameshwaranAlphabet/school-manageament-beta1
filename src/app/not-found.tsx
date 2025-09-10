
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Compass } from 'lucide-react';
import { Logo } from '@/components/logo';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 text-center">
       <div className="absolute inset-0 -z-10 h-full w-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] dark:bg-[radial-gradient(#ffffff20_1px,transparent_1px)]"></div>
        
        <div className="flex flex-col items-center justify-center">
            <Compass className="h-24 w-24 text-primary/50" strokeWidth={1} />

            <h1 className="mt-8 text-6xl font-bold tracking-tighter text-primary sm:text-8xl">
              404
            </h1>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-4xl">
                Page Not Found
            </h2>
            <p className="mt-4 max-w-md text-muted-foreground">
                Oops! It seems like the page you're looking for has gone on a field trip. Let's get you back on track.
            </p>
            <Button asChild className="mt-8">
              <Link href="/dashboard">Go to Dashboard</Link>
            </Button>
        </div>
        <footer className="absolute bottom-6 flex items-center gap-2 text-sm text-muted-foreground">
            <Logo className="h-5 w-5" /> MyaLphabet
        </footer>
    </main>
  );
}
