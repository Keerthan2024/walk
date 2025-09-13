import { CheckCircle2, Loader2 as Loader, XCircle } from "lucide-react";
import type { DetermineAuthenticationDecisionOutput } from "@/ai/flows/determine-authentication-decision";

interface AuthStatusProps {
  isLoading: boolean;
  authResult: DetermineAuthenticationDecisionOutput | null;
}

export function AuthStatus({ isLoading, authResult }: AuthStatusProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-4">
        <Loader className="h-20 w-20 animate-spin text-primary" />
        <span className="font-headline text-2xl text-muted-foreground">
          Authenticating...
        </span>
      </div>
    );
  }

  if (!authResult) {
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="w-20 h-20 rounded-full border-2 border-dashed border-muted-foreground flex items-center justify-center">
            <span className="text-3xl font-bold text-muted-foreground">?</span>
        </div>
        <span className="font-headline text-2xl text-muted-foreground">
          Awaiting Analysis
        </span>
      </div>
    );
  }
  
  const isAuthorized = authResult.authenticationDecision === "Authorized";
  const confidence = (authResult.confidenceScore * 100).toFixed(1);

  return (
    <div className="flex flex-col items-center gap-4">
      {isAuthorized ? (
        <CheckCircle2 className="h-20 w-20 text-success drop-shadow-[0_0_15px_hsl(var(--success))]" />
      ) : (
        <XCircle className="h-20 w-20 text-destructive drop-shadow-[0_0_15px_hsl(var(--destructive))]" />
      )}
      <span
        className={`font-headline text-4xl font-bold ${
          isAuthorized ? "text-success" : "text-destructive"
        }`}
      >
        {authResult.authenticationDecision}
      </span>
      <p className="text-lg text-foreground">
        Confidence: <span className="font-bold">{confidence}%</span>
      </p>
    </div>
  );
}
