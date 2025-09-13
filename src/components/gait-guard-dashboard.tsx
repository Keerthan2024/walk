
"use client";

import { useState, useEffect, useRef } from "react";
import type { DetermineAuthenticationDecisionOutput } from "@/ai/flows/determine-authentication-decision";
import { runGaitAnalysis } from "@/app/actions";
import { AuthStatus } from "@/components/ui/auth-status";
import { GlassyCard } from "@/components/ui/glassy-card";
import { GlowingButton } from "@/components/ui/glowing-button";
import { SensorChart } from "@/components/ui/sensor-chart";
import { Fingerprint, Footprints, BarChart, LogIn, LogOut, VideoOff, Camera } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";

type FusionStrategy = "feature-level" | "decision-level";

export function GaitGuardDashboard() {
  const [isLoading, setIsLoading] = useState(false);
  const [authResult, setAuthResult] =
    useState<DetermineAuthenticationDecisionOutput | null>(null);
  const [fusionStrategy, setFusionStrategy] =
    useState<FusionStrategy>("decision-level");
  const [analysisStarted, setAnalysisStarted] = useState(false);
  const { user, signInWithGoogle, signOut } = useAuth();
  const { toast } = useToast();
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Unsupported Browser',
          description: 'Your browser does not support camera access.',
        });
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this feature.',
        });
      }
    };

    if (user) {
        getCameraPermission();
    }
  }, [user, toast]);


  const handleStartAnalysis = async () => {
    setIsLoading(true);
    setAuthResult(null);
    setAnalysisStarted(true);

    try {
      const result = await runGaitAnalysis({ fusionStrategy });
      setAuthResult(result);
    } catch (e) {
      console.error(e);
      setAuthResult({
        authenticationDecision: "Unauthorized",
        confidenceScore: 0,
        reason: "An error occurred during analysis."
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <GlassyCard>
          <div className="p-8 flex flex-col items-center gap-6">
            <h2 className="text-2xl font-headline text-center">Welcome to GaitGuard</h2>
            <p className="text-muted-foreground text-center max-w-sm">
              Please sign in to access the continuous authentication dashboard.
            </p>
            <GlowingButton onClick={signInWithGoogle}>
              <LogIn />
              Sign In with Google
            </GlowingButton>
          </div>
        </GlassyCard>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 flex flex-col gap-6">
        <GlassyCard>
          <div className="p-6 flex flex-col items-center justify-center text-center h-[28rem]">
            <h2 className="font-headline text-2xl font-bold mb-4">Authentication</h2>
            <div className="flex-grow flex items-center justify-center">
              <AuthStatus
                isLoading={isLoading}
                authResult={authResult}
              />
            </div>
            <p className="text-sm text-muted-foreground mt-4 min-h-[40px]">
              {isLoading ? "Analyzing your gait pattern..." : authResult?.reason || "Click 'Start Analysis' to begin."}
            </p>
          </div>
        </GlassyCard>
        
        <GlassyCard>
          <div className="p-6">
             <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <Footprints className="h-6 w-6 text-primary" />
                  <h2 className="font-headline text-2xl font-bold">Pose Analysis</h2>
                </div>
                <GlowingButton onClick={signOut} className="w-auto h-auto px-4 py-2 text-sm">
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </GlowingButton>
             </div>
             <div className="flex justify-center items-center h-48 bg-background/50 rounded-md overflow-hidden relative">
                <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                {hasCameraPermission === false && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 text-center p-4">
                        <VideoOff className="h-10 w-10 text-destructive mb-2" />
                        <p className="font-semibold text-destructive">Camera Access Denied</p>
                        <p className="text-xs text-muted-foreground">Please enable camera permissions in your browser.</p>
                    </div>
                )}
                 {hasCameraPermission === null && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 text-center p-4">
                        <Camera className="h-10 w-10 text-muted-foreground animate-pulse" />
                        <p className="text-sm text-muted-foreground mt-2">Requesting camera access...</p>
                    </div>
                )}
             </div>
          </div>
        </GlassyCard>
      </div>

      <div className="lg:col-span-2 flex flex-col gap-6">
        <GlassyCard>
          <div className="p-6">
            <div className="flex items-center gap-3 mb-4">
                <BarChart className="h-6 w-6 text-primary" />
                <h2 className="font-headline text-2xl font-bold">Inertial Sensors</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SensorChart
                title="Accelerometer"
                isAnimating={analysisStarted && isLoading}
                yDomain={[-15, 15]}
              />
              <SensorChart
                title="Gyroscope"
                isAnimating={analysisStarted && isLoading}
                yDomain={[-10, 10]}
              />
            </div>
          </div>
        </GlassyCard>
        
        <GlassyCard>
          <div className="p-6">
            <h2 className="font-headline text-2xl font-bold mb-4">Control Panel</h2>
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="w-full md:w-auto">
                    <Label htmlFor="fusion-strategy" className="font-headline text-sm mb-2 block">Fusion Strategy</Label>
                    <Select
                        value={fusionStrategy}
                        onValueChange={(value) => setFusionStrategy(value as FusionStrategy)}
                        disabled={isLoading}
                    >
                        <SelectTrigger id="fusion-strategy" className="w-full md:w-[200px] bg-background/50">
                            <SelectValue placeholder="Select strategy" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="decision-level">Decision-Level</SelectItem>
                            <SelectItem value="feature-level">Feature-Level</SelectItem>
                        </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-2">Choose how data sources are combined.</p>
                </div>
                <GlowingButton onClick={handleStartAnalysis} disabled={isLoading || !hasCameraPermission} className="w-full md:w-auto">
                  <Fingerprint />
                  {isLoading ? "Analyzing..." : "Start Analysis"}
                </GlowingButton>
            </div>
          </div>
        </GlassyCard>
      </div>
    </div>
  );
}

    