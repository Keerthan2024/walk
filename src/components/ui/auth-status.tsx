import { CheckCircle2, Loader2 as Loader, XCircle, ShieldQuestion, UserCheck } from "lucide-react";
import type { DetermineAuthenticationDecisionOutput } from "@/ai/flows/determine-authentication-decision";

interface AuthStatusProps {
  isLoading: boolean;
  authResult: DetermineAuthenticationDecisionOutput | null;
  phase: "enrollment" | "authentication";
}

export function AuthStatus({ isLoading, authResult, phase }: AuthStatusProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-4">
        <Loader className="h-20 w-20 animate-spin text-primary" />
        <span className="font-headline text-2xl text-muted-foreground">
          {phase === 'enrollment' ? "Recording..." : "Authenticating..."}
        </span>
      </div>
    );
  }

  if (phase === 'enrollment' || !authResult) {
    return (
      <div className="flex flex-col items-center gap-4">
         <div className="w-24 h-24 rounded-full border-2 border-dashed border-muted-foreground flex items-center justify-center">
            <UserCheck className="h-12 w-12 text-muted-foreground" />
        </div>
        <span className="font-headline text-2xl text-muted-foreground">
          Ready to {phase === 'enrollment' ? 'Enroll' : 'Authenticate'}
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
        {isAuthorized ? 'Access Granted' : 'Access Denied'}
      </span>
      <p className="text-lg text-foreground">
        Confidence: <span className="font-bold">{confidence}%</span>
      </p>
    </div>
  );
}
