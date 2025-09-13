import { ShieldCheck } from "lucide-react";

export function Header() {
  return (
    <header className="mb-8 flex flex-col items-center text-center">
      <div className="mb-4 flex items-center gap-3">
        <ShieldCheck className="h-10 w-10 text-primary drop-shadow-[0_0_10px_hsl(var(--primary))] animate-pulse" />
        <h1 className="font-headline text-4xl font-bold tracking-tighter text-foreground sm:text-5xl md:text-6xl">
          GaitGuard
        </h1>
      </div>
      <p className="max-w-xl text-muted-foreground md:text-lg">
        Continuous, Unobtrusive Authentication via Multimodal Gait Analysis.
      </p>
    </header>
  );
}
