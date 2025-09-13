import { AuthProvider } from '@/contexts/auth-context';
import { GaitGuardDashboard } from '@/components/gait-guard-dashboard';
import { Header } from '@/components/header';
import { BackgroundAnimation } from '@/components/ui/background-animation';

export default function Home() {
  return (
    <AuthProvider>
      <div className="relative min-h-screen w-full overflow-hidden">
        <BackgroundAnimation />
        <main className="relative z-10 flex flex-col items-center p-4 sm:p-6 md:p-8">
          <Header />
          <GaitGuardDashboard />
        </main>
      </div>
    </AuthProvider>
  );
}
