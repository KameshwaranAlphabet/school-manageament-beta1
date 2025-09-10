
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/hooks/use-auth';

export default function AuthSuccessPage() {
    const router = useRouter();
    const { user } = useAuth();
    const [progress, setProgress] = useState(10);

    useEffect(() => {
        const timer = setTimeout(() => setProgress(100), 100);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        // Redirect as soon as the user object is available and progress is complete
        if (user && progress === 100) {
            // A minimal delay for the animation to feel complete
            const redirectTimer = setTimeout(() => {
                router.push('/dashboard');
            }, 500); 
            return () => clearTimeout(redirectTimer);
        }
    }, [user, progress, router]);

    return (
        <div className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden bg-background p-4 text-center">
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-gradient-to-br from-background to-primary/5"></div>
                <div className="absolute -bottom-1/4 left-0 h-1/2 w-1/2 animate-[pulse_8s_cubic-bezier(0.4,0,0.6,1)_infinite] rounded-full bg-primary/10 blur-3xl"></div>
                <div className="absolute -top-1/4 right-0 h-1/2 w-1/2 animate-[pulse_6s_cubic-bezier(0.4,0,0.6,1)_infinite] rounded-full bg-accent/20 blur-3xl"></div>
            </div>

            <div className="relative z-10 flex flex-col items-center gap-6">
                <div className="relative flex h-32 w-32 items-center justify-center">
                    <ShieldCheck className="absolute h-full w-full text-green-500/10" />
                    <svg className="absolute h-full w-full" viewBox="0 0 100 100">
                        <circle
                            className="stroke-current text-green-500/20"
                            strokeWidth="4"
                            cx="50"
                            cy="50"
                            r="45"
                            fill="transparent"
                        />
                        <circle
                            className="stroke-current text-green-500 animate-stroke-draw"
                            strokeWidth="4"
                            strokeLinecap="round"
                            cx="50"
                            cy="50"
                            r="45"
                            fill="transparent"
                            style={{ animationDelay: '0.2s' }}
                        />
                         <path
                            d="M30 50 L45 65 L70 40"
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="stroke-current text-green-500 animate-scale-in"
                            style={{ animationDelay: '0.7s', transformOrigin: '50% 50%' }}
                        />
                    </svg>
                </div>
                <div className="max-w-md">
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">
                        Authentication Successful
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        {user ? `Welcome back, ${user.name.split(' ')[0]}! Preparing your dashboard...` : 'Finalizing setup...'}
                    </p>
                </div>
                <Progress value={progress} className="w-full max-w-sm transition-all duration-1000 ease-linear" />
            </div>
        </div>
    );
}
