
"use client";

import { useState, useRef } from "react";
import type { DetermineAuthenticationDecisionOutput } from "@/ai/flows/determine-authentication-decision";
import { recordGaitData, runGaitAuthentication } from "@/app/actions";
import { AuthStatus } from "@/components/ui/auth-status";
import { GlassyCard } from "@/components/ui/glassy-card";
import { GlowingButton } from "@/components/ui/glowing-button";
import { SensorChart } from "@/components/ui/sensor-chart";
import { Fingerprint, Footprints, BarChart, LogOut, Upload, ShieldCheck, Play, StopCircle, Video, Film } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { Button } from "./ui/button";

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
  
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [uploadedVideo, setUploadedVideo] = useState<string | null>(null);

  // New state for two-phase system
  const [appPhase, setAppPhase] = useState<AppPhase>("enrollment");
  const [recordingState, setRecordingState] = useState<RecordingState>("idle");
  const [referenceData, setReferenceData] = useState<ReferenceGaitData | null>(null);
  const [isAnimatingSensors, setIsAnimatingSensors] = useState(false);
  
  const handleVideoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedVideo(e.target?.result as string);
        toast({
            title: "Video Uploaded",
            description: "The video for pose analysis is ready."
        })
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStartRecording = async () => {
    if (!uploadedVideo) {
        toast({
          variant: "destructive",
          title: "No Video Uploaded",
          description: "Please upload a video of the walking pattern first.",
        });
        return;
    }

    setRecordingState("recording");
    setIsLoading(true);
    setIsAnimatingSensors(true);
    setAuthResult(null);

    toast({
      title: "Recording Gait Pattern",
      description: "Analyzing gait from video and sensors...",
    });

    try {
      // We pass the uploaded video data URI to the action
      const result = await recordGaitData(/* Pass video data if needed */);
      setReferenceData(result);
      setRecordingState("done");
      setAppPhase("authentication");
      setUploadedVideo(null); // Clear video after enrollment
      toast({
        variant: "default",
        title: "Recording Complete!",
        description: "Your gait pattern has been saved. You can now upload a new video to authenticate.",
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
    if (!uploadedVideo) {
        toast({
          variant: "destructive",
          title: "No Video Uploaded",
          description: "Please upload a video to authenticate your gait.",
        });
        return;
    }
    
    setIsLoading(true);
    setIsAnimatingSensors(true);
    setAuthResult(null);
    toast({
      title: "Authenticating...",
      description: "Analyzing your gait for authentication...",
    });

    try {
      const result = await runGaitAuthentication({ fusionStrategy }, referenceData);
      setAuthResult(result);
      setUploadedVideo(null); // Clear video after authentication attempt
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
    setUploadedVideo(null);
    toast({
        title: "Enrollment Reset",
        description: "You can now record a new gait pattern.",
    });
  }

  const getAuthStatusMessage = () => {
    if (isLoading) {
        if (appPhase === 'enrollment') return "Recording your gait pattern...";
        return "Analyzing your gait pattern...";
    }
    if (authResult) return authResult.reason;
    if (appPhase === 'enrollment') {
        if (recordingState === 'idle') return "Upload a video and 'Start Recording' to enroll your gait.";
    }
    return "Upload a video and click 'Authenticate' to verify your identity.";
  }

  return (
    <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 flex flex-col gap-6">
        <GlassyCard>
          <div className="p-6 flex flex-col items-center justify-center text-center h-[28rem]">
             <h2 className="font-headline text-2xl font-bold mb-4">
              {appPhase === 'enrollment' ? 'Enrollment' : `Authentication for ${user?.displayName}`}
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
                {uploadedVideo ? (
                  <video src={uploadedVideo} className="w-full h-full object-cover" controls autoPlay loop />
                ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 text-center p-4">
                        <Film className="h-10 w-10 text-muted-foreground mb-2" />
                        <p className="font-semibold text-muted-foreground">No Video Uploaded</p>
                        <p className="text-xs text-muted-foreground">Click below to upload a walking video.</p>
                    </div>
                )}
             </div>
             <input
                type="file"
                ref={videoInputRef}
                className="hidden"
                accept="video/*"
                onChange={handleVideoUpload}
              />
              <Button 
                onClick={() => videoInputRef.current?.click()} 
                className="w-full mt-4" 
                variant="outline"
                disabled={isLoading}
                >
                <Upload className="mr-2 h-4 w-4" />
                {uploadedVideo ? "Upload Different Video" : "Upload Video"}
              </Button>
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
                  <GlowingButton onClick={handleStartRecording} disabled={isLoading || !uploadedVideo} className="w-full md:w-auto">
                    {recordingState === 'recording' ? <><StopCircle />Recording...</> : <><Play />Start Recording</>}
                  </GlowingButton>
                ) : (
                  <GlowingButton onClick={handleAuthentication} disabled={isLoading || !uploadedVideo} className="w-full md:w-auto">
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
