

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { GlowingButton } from '@/components/ui/glowing-button';
import { GlassyCard } from '@/components/ui/glassy-card';
import { LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { BackgroundAnimation } from '@/components/ui/background-animation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';


export default function LoginPage() {
  const { user, signInWithGoogle, signUpWithEmail, signInWithEmail, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [signUpUsername, setSignUpUsername] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpConfirmPassword, setSignUpConfirmPassword] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);


  useEffect(() => {
    if (!loading && user) {
      router.push('/');
    }
  }, [user, loading, router]);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    await signInWithEmail(signInEmail, signInPassword);
    setIsProcessing(false);
  }

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signUpPassword !== signUpConfirmPassword) {
      toast({
        variant: 'destructive',
        title: 'Passwords do not match',
        description: 'Please make sure your passwords match.',
      });
      return;
    }
    setIsProcessing(true);
    await signUpWithEmail(signUpEmail, signUpPassword, signUpUsername);
    setIsProcessing(false);
  }

  if (loading || user) {
    return (
        <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden">
            <BackgroundAnimation />
             <div className="relative z-10 flex animate-pulse items-center gap-3 text-lg text-muted-foreground">
                <ShieldCheck className="h-6 w-6" />
                <p>Loading session...</p>
            </div>
        </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden p-4">
        <BackgroundAnimation />
        <div className="relative z-10 flex flex-col items-center text-center">
            <div className="mb-8 flex flex-col items-center gap-4">
                <ShieldCheck className="h-12 w-12 text-primary drop-shadow-[0_0_10px_hsl(var(--primary))]" />
                <h1 className="font-headline text-4xl font-bold tracking-tighter text-foreground sm:text-5xl md:text-6xl">
                GaitGuard
                </h1>
                <p className="max-w-md text-muted-foreground md:text-lg">
                Continuous, Unobtrusive Authentication via Multimodal Gait Analysis.
                </p>
            </div>
            <GlassyCard className="w-full max-w-sm">
              <Tabs defaultValue="sign-in" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="sign-in">Sign In</TabsTrigger>
                  <TabsTrigger value="sign-up">Register</TabsTrigger>
                </TabsList>
                <TabsContent value="sign-in">
                  <form onSubmit={handleEmailSignIn}>
                    <div className="p-6 flex flex-col items-center gap-4 text-left">
                      <div className="w-full space-y-2">
                        <Label htmlFor="signin-email">Email</Label>
                        <Input id="signin-email" type="email" placeholder="you@example.com" value={signInEmail} onChange={e => setSignInEmail(e.target.value)} required disabled={isProcessing}/>
                      </div>
                      <div className="w-full space-y-2">
                        <Label htmlFor="signin-password">Password</Label>
                        <Input id="signin-password" type="password" placeholder="••••••••" value={signInPassword} onChange={e => setSignInPassword(e.target.value)} required disabled={isProcessing}/>
                      </div>
                      <Button type="submit" className="w-full" disabled={isProcessing}>
                        <LogIn /> {isProcessing ? 'Signing In...' : 'Sign In'}
                      </Button>
                    </div>
                  </form>
                </TabsContent>
                <TabsContent value="sign-up">
                  <form onSubmit={handleEmailSignUp}>
                    <div className="p-6 flex flex-col items-center gap-4 text-left">
                       <div className="w-full space-y-2">
                        <Label htmlFor="signup-username">Username</Label>
                        <Input id="signup-username" type="text" placeholder="Your Name" value={signUpUsername} onChange={e => setSignUpUsername(e.target.value)} required disabled={isProcessing}/>
                      </div>
                      <div className="w-full space-y-2">
                        <Label htmlFor="signup-email">Email</Label>
                        <Input id="signup-email" type="email" placeholder="you@example.com" value={signUpEmail} onChange={e => setSignUpEmail(e.target.value)} required disabled={isProcessing}/>
                      </div>
                      <div className="w-full space-y-2">
                        <Label htmlFor="signup-password">Password</Label>
                        <Input id="signup-password" type="password" placeholder="••••••••" value={signUpPassword} onChange={e => setSignUpPassword(e.target.value)} required disabled={isProcessing}/>
                      </div>
                       <div className="w-full space-y-2">
                        <Label htmlFor="signup-confirm-password">Confirm Password</Label>
                        <Input id="signup-confirm-password" type="password" placeholder="••••••••" value={signUpConfirmPassword} onChange={e => setSignUpConfirmPassword(e.target.value)} required disabled={isProcessing}/>
                      </div>
                      <Button type="submit" className="w-full" disabled={isProcessing}>
                        <UserPlus /> {isProcessing ? 'Creating Account...' : 'Create Account'}
                      </Button>
                    </div>
                  </form>
                </TabsContent>
              </Tabs>
              <div className="relative px-6 pb-6">
                <Separator />
                <span className="absolute left-1/2 -translate-x-1/2 -top-3 bg-card px-2 text-xs text-muted-foreground">OR</span>
              </div>
              <div className="px-6 pb-6">
                <GlowingButton onClick={signInWithGoogle} disabled={isProcessing}>
                  <LogIn />
                  Sign In with Google
                </GlowingButton>
              </div>
            </GlassyCard>
        </div>
    </div>
  );
}
