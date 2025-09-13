
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { GaitGuardDashboard } from '@/components/gait-guard-dashboard';
import { Header } from '@/components/header';
import { BackgroundAnimation } from '@/components/ui/background-animation';
import { ShieldCheck } from 'lucide-react';

function AuthenticatedPage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);

    if (loading || !user) {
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
        <div className="relative min-h-screen w-full overflow-hidden">
            <BackgroundAnimation />
            <main className="relative z-10 flex flex-col items-center p-4 sm:p-6 md:p-8">
                <Header />
                <GaitGuardDashboard />
            </main>
      </div>
    );
}

// Defining props explicitly as empty can help prevent Next.js from passing down
// router params in a way that causes enumeration errors.
type HomeProps = {};

export default function Home({}: HomeProps) {
  return (
      <AuthenticatedPage />
  );
}
