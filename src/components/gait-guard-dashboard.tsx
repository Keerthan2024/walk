
"use client";

import { useState, useEffect, useRef } from "react";
import type { DetermineAuthenticationDecisionOutput } from "@/ai/flows/determine-authentication-decision";
import { recordGaitData, runGaitAuthentication } from "@/app/actions";
import { AuthStatus } from "@/components/ui/auth-status";
import { GlassyCard } from "@/components/ui/glassy-card";
import { GlowingButton } from "@/components/ui/glowing-button";
import { SensorChart } from "@/components/ui/sensor-chart";
import { Fingerprint, Footprints, BarChart, LogIn, LogOut, VideoOff, Camera, ShieldCheck, Play, StopCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";

type FusionStrategy = "feature-level" | "decision-level";
type AppPhase = "enrollment" | "authentication";
type RecordingState = "idle" | "recording" | "done";

type ReferenceGaitData = {
    sensorConfidence: number;
    poseConfidence: number;
};

export function GaitGuardDashboard() {
  const [isLoading, setIsLoading] = useState(false);
  const [authResult, setAuthResult] =
    useState<DetermineAuthenticationDecisionOutput | null>(null);
  const [fusionStrategy, setFusionStrategy] =
    useState<FusionStrategy>("decision-level");
  
  const { user, signInWithGoogle, signOut } = useAuth();
  const { toast } = useToast();
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

  // New state for two-phase system
  const [appPhase, setAppPhase] = useState<AppPhase>("enrollment");
  const [recordingState, setRecordingState] = useState<RecordingState>("idle");
  const [referenceData, setReferenceData] = useState<ReferenceGaitData | null>(null);
  const [isAnimatingSensors, setIsAnimatingSensors] = useState(false);
  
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

  const handleStartRecording = async () => {
    setRecordingState("recording");
    setIsLoading(true);
    setIsAnimatingSensors(true);
    setAuthResult(null);

    toast({
      title: "Recording Gait Pattern",
      description: "Please walk for about 15 steps.",
    });

    try {
      const result = await recordGaitData();
      setReferenceData(result);
      setRecordingState("done");
      setAppPhase("authentication");
      toast({
        variant: "default",
        title: "Recording Complete!",
        description: "Your gait pattern has been saved. You can now authenticate.",
      });
    } catch (e) {
      console.error(e);
      toast({
        variant: "destructive",
        title: "Recording Failed",
        description: "Could not record your gait pattern. Please try again.",
      });
      setRecordingState("idle");
    } finally {
      setIsLoading(false);
      setIsAnimatingSensors(false);
    }
  };

  const handleAuthentication = async () => {
    if (!referenceData) {
      toast({
        variant: "destructive",
        title: "Not Enrolled",
        description: "Please record your gait pattern first before authenticating.",
      });
      return;
    }
    
    setIsLoading(true);
    setIsAnimatingSensors(true);
    setAuthResult(null);
    toast({
      title: "Authenticating...",
      description: "Please walk for about 10 steps.",
    });

    try {
      const result = await runGaitAuthentication({ fusionStrategy }, referenceData);
      setAuthResult(result);
    } catch (e) {
      console.error(e);
      setAuthResult({
        authenticationDecision: "Unauthorized",
        confidenceScore: 0,
        reason: "An error occurred during authentication."
      });
    } finally {
      setIsLoading(false);
      setIsAnimatingSensors(false);
    }
  };
  
  const resetEnrollment = () => {
    setAppPhase("enrollment");
    setRecordingState("idle");
    setReferenceData(null);
    setAuthResult(null);
    toast({
        title: "Enrollment Reset",
        description: "You can now record a new gait pattern.",
    });
  }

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

  const getAuthStatusMessage = () => {
    if (isLoading) {
        if (appPhase === 'enrollment') return "Recording your gait pattern...";
        return "Analyzing your gait pattern...";
    }
    if (authResult) return authResult.reason;
    if (appPhase === 'enrollment') {
        if (recordingState === 'idle') return "Click 'Start Recording' to enroll your gait.";
    }
    return "Click 'Authenticate' to verify your identity.";
  }

  return (
    <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 flex flex-col gap-6">
        <GlassyCard>
          <div className="p-6 flex flex-col items-center justify-center text-center h-[28rem]">
             <h2 className="font-headline text-2xl font-bold mb-4">
              {appPhase === 'enrollment' ? 'Enrollment' : `Authentication for ${user.displayName}`}
            </h2>
            <div className="flex-grow flex items-center justify-center">
              <AuthStatus
                isLoading={isLoading}
                authResult={authResult}
                phase={appPhase}
              />
            </div>
            <p className="text-sm text-muted-foreground mt-4 min-h-[40px]">
              {getAuthStatusMessage()}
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
                        <p className="text-xs text-muted-foreground">Please enable camera permissions.</p>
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
                isAnimating={isAnimatingSensors}
                yDomain={[-15, 15]}
              />
              <SensorChart
                title="Gyroscope"
                isAnimating={isAnimatingSensors}
                yDomain={[-10, 10]}
              />
            </div>
          </div>
        </GlassyCard>
        
        <GlassyCard>
          <div className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="font-headline text-2xl font-bold mb-4">Control Panel</h2>
              </div>
              {appPhase === 'authentication' && (
                <button onClick={resetEnrollment} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                  Record new pattern
                </button>
              )}
            </div>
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
                
                {appPhase === 'enrollment' ? (
                  <GlowingButton onClick={handleStartRecording} disabled={isLoading || !hasCameraPermission} className="w-full md:w-auto">
                    {recordingState === 'recording' ? <><StopCircle />Recording...</> : <><Play />Start Recording</>}
                  </GlowingButton>
                ) : (
                  <GlowingButton onClick={handleAuthentication} disabled={isLoading || !hasCameraPermission} className="w-full md:w-auto">
                    <Fingerprint />
                    {isLoading ? "Authenticating..." : "Authenticate"}
                  </GlowingButton>
                )}
            </div>
          </div>
        </GlassyCard>
      </div>
    </div>
  );
}
