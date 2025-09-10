
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from 'next/link';
import { useAuth } from "@/hooks/use-auth";
import type { Role } from "@/types";
import { Button } from "@/components/ui/button";
import { Mail, Lock, Eye, EyeOff, User, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('student');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
 
  const handleRegister = async () => {
    setError('');
    setLoading(true);
    try {
      await register(name, email, password, role);
      router.push('/auth-success');
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-background p-4 overflow-hidden">
      <div className="absolute inset-0 -z-10 h-full w-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] dark:bg-[radial-gradient(#ffffff20_1px,transparent_1px)]"></div>
        
      <div className="group relative w-full max-w-lg rounded-xl border border-border bg-card shadow-2xl shadow-black/20">
        <Card className="w-full bg-transparent shadow-none relative">
          <CardHeader className="text-center">
              <Link href="/" className="mb-2 flex justify-center">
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
              <CardTitle className="text-2xl">Create an account</CardTitle>
              <CardDescription>Enter your details to get started</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
               {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
               <div className="grid gap-2">
                  <Label htmlFor="name">Full Name</Label>
                   <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input 
                            id="name" 
                            type="text" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. John Doe"
                            className="pl-10" 
                        />
                    </div>
                </div>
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
                    <Label htmlFor="password">Password</Label>
                     <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input 
                            id="password" 
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Must be at least 6 characters"
                            className="pl-10 pr-10" 
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2">
                          {showPassword ? <EyeOff className="h-5 w-5 text-muted-foreground" /> : <Eye className="h-5 w-5 text-muted-foreground" />}
                        </button>
                    </div>
                </div>
                <div className="grid gap-2">
                  <Label>I am a...</Label>
                  <RadioGroup defaultValue="student" onValueChange={(v) => setRole(v as Role)} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <RadioGroupItem value="student" id="student" className="peer sr-only" />
                      <Label htmlFor="student" className="flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                        Student
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem value="staff" id="staff" className="peer sr-only" />
                      <Label htmlFor="staff" className="flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                        Staff
                      </Label>
                    </div>
                     <div>
                      <RadioGroupItem value="parent" id="parent" className="peer sr-only" />
                      <Label htmlFor="parent" className="flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                        Parent
                      </Label>
                    </div>
                     <div>
                      <RadioGroupItem value="admin" id="admin" className="peer sr-only" />
                      <Label htmlFor="admin" className="flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                        Admin
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              <Button type="button" className="w-full" onClick={handleRegister} disabled={loading}>
                 {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Account
              </Button>
               <div className="mt-4 text-center text-sm">
                    Already have an account?{' '}
                    <Link href="/" className="underline">
                        Sign in
                    </Link>
                </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
