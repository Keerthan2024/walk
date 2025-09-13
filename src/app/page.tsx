
'use client';

import { GaitGuardDashboard } from '@/components/gait-guard-dashboard';
import { Header } from '@/components/header';
import { BackgroundAnimation } from '@/components/ui/background-animation';

function AuthenticatedPage() {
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
