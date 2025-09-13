
import { CheckCircle2, Loader2 as Loader, XCircle, ShieldQuestion, UserCheck, Footprints, Video, UserPlus, Camera } from "lucide-react";
import type { DetermineAuthenticationDecisionOutput } from "@/ai/flows/determine-authentication-decision";

interface AuthStatusProps {
  isLoading: boolean;
  authResult: DetermineAuthenticationDecisionOutput | null;
  phase: "enrollment" | "authentication";
  step: "idle" | "capturingSensor" | "recordSensor" | "captureVideo" | "analyzingVideo" | "authenticating" | "done";
}

export function AuthStatus({ isLoading, authResult, phase, step }: AuthStatusProps) {
  if (isLoading) {
    let text = "Processing...";
    if (step === 'recordSensor') text = "Analyzing Sensors...";
    if (step === 'analyzingVideo') text = "Analyzing Video...";
    if (step === 'authenticating') text = "Authenticating...";
    if (step === 'done' && phase === 'enrollment') text = "Saving Pattern...";

    return (
      <div className="flex flex-col items-center gap-4">
        <Loader className="h-20 w-20 animate-spin text-primary" />
        <span className="font-headline text-2xl text-muted-foreground">
          {text}
        </span>
      </div>
    );
  }

  // Final result screen for authentication
  if (phase === 'authentication' && authResult && step === 'done') {
      const isAuthorized = authResult.authenticationDecision === "Authorized";
      const confidence = (authResult.confidenceScore * 100).toFixed(1);

      return (
        <div className="flex flex-col items-center gap-4 text-center">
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

  // Status for various steps
  let Icon = UserPlus;
  let text = "Ready to Enroll";
  let isSpinning = false;

  if (phase === 'enrollment') {
      if (step === 'idle') { Icon = UserPlus; text = "Ready to Enroll"; }
      if (step === 'capturingSensor') { Icon = Footprints; text = "Recording..."; isSpinning = true; }
      if (step === 'recordSensor') { Icon = Footprints; text = "Recording Sensors"; }
      if (step === 'captureVideo') { Icon = Camera; text = "Awaiting Video"; }
      if (step === 'analyzingVideo') { Icon = Loader; text = "Analyzing..."; isSpinning = true;}
      if (step === 'done') { Icon = CheckCircle2; text = "Enrolled!"; }
  } else { // Authentication
      if (step === 'idle') { Icon = ShieldQuestion; text = "Ready to Authenticate"; }
      if (step === 'capturingSensor') { Icon = Footprints; text = "Recording..."; isSpinning = true; }
      if (step === 'recordSensor') { Icon = Footprints; text = "Recording Sensors"; }
      if (step === 'captureVideo') { Icon = Camera; text = "Awaiting Video"; }
      if (step === 'analyzingVideo') { Icon = Loader; text = "Analyzing..."; isSpinning = true;}
      if (step === 'authenticating') { Icon = Loader; text = "Authenticating..."; isSpinning = true; }
      if (step === 'done' && !authResult) { Icon = CheckCircle2; text = "Ready"; }
  }


  return (
    <div className="flex flex-col items-center gap-4 text-center">
       <div className="relative w-24 h-24">
          <div className={`w-24 h-24 rounded-full border-2 border-dashed border-muted-foreground flex items-center justify-center ${isSpinning ? 'animate-spin' : ''}`}>
              <Icon className={`h-12 w-12 text-muted-foreground`} />
          </div>
      </div>
      <span className="font-headline text-2xl text-muted-foreground">
        {text}
      </span>
    </div>
  );
}

    