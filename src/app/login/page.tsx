
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { GlowingButton } from '@/components/ui/glowing-button';
import { GlassyCard } from '@/components/ui/glassy-card';
import { LogIn, ShieldCheck } from 'lucide-react';
import { BackgroundAnimation } from '@/components/ui/background-animation';

export default function LoginPage() {
  const { user, signInWithGoogle, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/');
    }
  }, [user, loading, router]);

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
            <GlassyCard>
                <div className="p-8 flex flex-col items-center gap-6">
                    <h2 className="text-2xl font-headline text-center">Welcome Back</h2>
                    <p className="text-muted-foreground text-center max-w-sm">
                    Sign in to access the continuous authentication dashboard.
                    </p>
                    <GlowingButton onClick={signInWithGoogle}>
                    <LogIn />
                    Sign In with Google
                    </GlowingButton>
                </div>
            </GlassyCard>
        </div>
    </div>
  );
}
