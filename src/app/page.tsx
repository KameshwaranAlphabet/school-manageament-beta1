

"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from 'next/link';
import { useAuth } from "@/hooks/use-auth";
import type { Role } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Shield, User, GraduationCap, Heart, Mail, Lock, Eye, EyeOff, ClipboardCheck, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
        <title>Google</title>
        <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12.28s5.56 12.28 12.173 12.28c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.667-.053-1.333-.16-2z" />
    </svg>
);


export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
 

  const handleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-background p-4 overflow-hidden">
      <div className="absolute inset-0 -z-10 h-full w-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] dark:bg-[radial-gradient(#ffffff20_1px,transparent_1px)]"></div>
        
      <div 
        className="group relative w-full max-w-lg rounded-xl border border-border bg-card shadow-2xl shadow-black/20 transition-transform duration-300 ease-out hover:scale-[1.02]"
      >
        <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-br from-primary/20 via-transparent to-primary/20 opacity-0 transition-opacity duration-500 group-hover:opacity-100"></div>
        <Card className="w-full bg-transparent shadow-none relative">
          <CardHeader className="text-center">
              <Link href="/dashboard" className="mb-2 flex justify-center">
                  <Image 
                    src="https://firebasestorage.googleapis.com/v0/b/myalphabet-beta1.firebasestorage.app/o/aLphabet%20logo%20Black.png?alt=media&token=f7bebc6b-4d93-4d5b-9fcc-eed51690538c" 
                    alt="aLphabet School Logo"
                    width={220}
                    height={55}
                    className="object-contain dark:hidden"
                    priority
                  />
                  <Image 
                    src="https://firebasestorage.googleapis.com/v0/b/myalphabet-beta1.firebasestorage.app/o/aLphabet%20logo%20white.png?alt=media&token=cb819c60-dfd7-4e47-a393-05ee062bb21b" 
                    alt="aLphabet School Logo"
                    width={220}
                    height={55}
                    className="object-contain hidden dark:block"
                    priority
                  />
              </Link>
              <CardTitle className="text-2xl">Welcome back</CardTitle>
              <CardDescription>Sign in to access your dashboard</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
               {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
               <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                   <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input 
                            id="email" 
                            type="email" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="user@alphabet.school"
                            className="pl-10" 
                        />
                    </div>
                </div>
                <div className="grid gap-2">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="password">Password</Label>
                         <a href="#" className="text-sm font-medium text-primary hover:underline">Forgot password?</a>
                    </div>
                     <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input 
                            id="password" 
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="pl-10 pr-10" 
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2">
                          {showPassword ? <EyeOff className="h-5 w-5 text-muted-foreground" /> : <Eye className="h-5 w-5 text-muted-foreground" />}
                        </button>
                    </div>
                </div>
                <div className="flex items-center">
                    <Checkbox id="remember-me" />
                    <Label htmlFor="remember-me" className="ml-2 font-normal">Remember me</Label>
                </div>
              <Button type="button" className="w-full" onClick={handleLogin} disabled={loading}>
                 {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Sign In
              </Button>
               <div className="relative my-2">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">
                    OR
                    </span>
                </div>
                </div>
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                             <div className="w-full">
                                <Button variant="outline" className="w-full" onClick={handleLogin} disabled>
                                    <GoogleIcon className="mr-2 h-4 w-4" />
                                    Sign in with Google
                                </Button>
                            </div>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Google Sign-in is temporarily unavailable.</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
                <div className="mt-4 text-center text-sm">
                    Don&apos;t have an account?{' '}
                    <Link href="/register" className="underline">
                        Sign up
                    </Link>
                </div>
          </CardContent>
          <CardFooter className="flex-col text-center text-xs text-muted-foreground">
             <p>&copy; 2025 aLphabet internationaL schooL.</p>
             <p className="flex items-center gap-1">
                Crafted with care by aLphabet IT Dept <Heart className="h-3 w-3 text-red-500 fill-current" />
             </p>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
