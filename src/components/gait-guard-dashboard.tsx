
"use client";

import { useState, useRef, useEffect } from "react";
import type { DetermineAuthenticationDecisionOutput } from "@/ai/flows/determine-authentication-decision";
import { recordSensorPattern, analyzeVideoPattern, runGaitAuthentication } from "@/app/actions";
import { AuthStatus } from "@/components/ui/auth-status";
import { GlassyCard } from "@/components/ui/glassy-card";
import { GlowingButton } from "@/components/ui/glowing-button";
import { SensorChart } from "@/components/ui/sensor-chart";
import { Fingerprint, Footprints, BarChart, LogOut, Upload, Play, Video, Redo } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";

type FusionStrategy = "feature-level" | "decision-level";
type AppPhase = "enrollment" | "authentication";
type Step = "idle" | "recordSensor" | "uploadVideo" | "authenticating" | "done";

type GaitData = {
    sensorConfidence: number | null;
    poseConfidence: number | null;
};

export function GaitGuardDashboard() {
  const [isLoading, setIsLoading] = useState(false);
  const [authResult, setAuthResult] = useState<DetermineAuthenticationDecisionOutput | null>(null);
  const [fusionStrategy, setFusionStrategy] = useState<FusionStrategy>("decision-level");
  
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [uploadedVideo, setUploadedVideo] = useState<string | null>(null);

  const [appPhase, setAppPhase] = useState<AppPhase>("enrollment");
  const [currentStep, setCurrentStep] = useState<Step>("idle");

  const [referenceData, setReferenceData] = useState<GaitData>({ sensorConfidence: null, poseConfidence: null });
  const [authData, setAuthData] = useState<GaitData>({ sensorConfidence: null, poseConfidence: null });
  
  const [isAnimatingSensors, setIsAnimatingSensors] = useState(false);

  useEffect(() => {
    // When the video is uploaded in the right step, proceed with analysis
    if ((appPhase === 'enrollment' && currentStep === 'uploadVideo' && uploadedVideo && referenceData.sensorConfidence !== null) || 
        (appPhase === 'authentication' && currentStep === 'uploadVideo' && uploadedVideo && authData.sensorConfidence !== null)) {
      handleVideoAnalysis();
    }
  }, [uploadedVideo, currentStep]);

  useEffect(() => {
    // When both parts of auth data are collected, run authentication
    if (appPhase === 'authentication' && authData.sensorConfidence !== null && authData.poseConfidence !== null && referenceData.sensorConfidence !== null && referenceData.poseConfidence !== null) {
      handleFinalAuthentication();
    }
  }, [authData, appPhase, referenceData]);


  const handleStartSensorRecording = async () => {
    setIsLoading(true);
    setIsAnimatingSensors(true);
    setAuthResult(null);
    setCurrentStep('recordSensor');

    toast({
      title: "Recording Sensor Data...",
      description: `Capturing ${appPhase === 'enrollment' ? '15' : '10'} steps for your gait pattern.`,
    });

    try {
      const result = await recordSensorPattern(appPhase);
      if (appPhase === 'enrollment') {
        setReferenceData(prev => ({ ...prev, sensorConfidence: result.sensorConfidence }));
      } else {
        setAuthData(prev => ({ ...prev, sensorConfidence: result.sensorConfidence }));
      }
      setCurrentStep('uploadVideo');
      toast({
        title: "Sensor Recording Complete!",
        description: "Next, please upload a video of your walk.",
      });
    } catch (e) {
      console.error(e);
      toast({
        variant: "destructive",
        title: "Sensor Recording Failed",
        description: "Could not record your sensor data. Please try again.",
      });
      setCurrentStep("idle");
    } finally {
      setIsLoading(false);
      setIsAnimatingSensors(false);
    }
  };

  const handleVideoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedVideo(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleVideoAnalysis = async () => {
      if(!uploadedVideo) return;

      setIsLoading(true);
      toast({
        title: "Analyzing Video...",
        description: "Extracting pose features from the uploaded video.",
      });

      try {
        const result = await analyzeVideoPattern(uploadedVideo, appPhase);
        
        if (appPhase === 'enrollment') {
          setReferenceData(prev => ({ ...prev, poseConfidence: result.poseConfidence }));
          setCurrentStep('done');
          setAppPhase('authentication');
          setCurrentStep('idle');
          setUploadedVideo(null);
          toast({
            title: "Enrollment Complete!",
            description: "Your gait pattern is saved. You can now authenticate.",
          });

        } else { // authentication
          setAuthData(prev => ({ ...prev, poseConfidence: result.poseConfidence }));
          // The useEffect for authData will trigger final authentication
        }

      } catch(e) {
          console.error(e);
          toast({
            variant: "destructive",
            title: "Video Analysis Failed",
            description: "Could not analyze the video. Please try again.",
          });
          setCurrentStep('uploadVideo');
      } finally {
        setIsLoading(false);
      }
  }

  const handleFinalAuthentication = async () => {
    if (!referenceData.sensorConfidence || !referenceData.poseConfidence || !authData.sensorConfidence || !authData.poseConfidence) return;
    
    setIsLoading(true);
    setCurrentStep('authenticating');
    setAuthResult(null);
    toast({
      title: "Authenticating...",
      description: "Comparing your current gait to the enrolled pattern...",
    });

    try {
      const result = await runGaitAuthentication(fusionStrategy, referenceData as Required<GaitData>, authData as Required<GaitData>);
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
      setCurrentStep('done');
      setUploadedVideo(null);
      // Don't reset auth data, to show results
    }
  };
  
  const resetEnrollment = () => {
    setAppPhase("enrollment");
    setCurrentStep("idle");
    setReferenceData({ sensorConfidence: null, poseConfidence: null });
    setAuthData({ sensorConfidence: null, poseConfidence: null });
    setAuthResult(null);
    setUploadedVideo(null);
    toast({
        title: "Enrollment Reset",
        description: "You can now record a new gait pattern.",
    });
  }

  const getProgress = () => {
      if (appPhase === 'enrollment') {
          if (currentStep === 'recordSensor') return 25;
          if (referenceData.sensorConfidence !== null) return 50;
          if (currentStep === 'uploadVideo') return 75;
          if (referenceData.poseConfidence !== null) return 100;
      }
      if (appPhase === 'authentication') {
          if (currentStep === 'idle' && authResult) return 100;
          if (currentStep === 'recordSensor') return 25;
          if (authData.sensorConfidence !== null) return 50;
          if (currentStep === 'uploadVideo') return 75;
          if (authData.poseConfidence !== null) return 100;
      }
      return 0;
  }
  
  const isButtonDisabled = isLoading || (appPhase === 'authentication' && currentStep !== 'idle' && !authResult);

  const getStatusMessage = () => {
    if (isLoading) {
        if(currentStep === 'recordSensor') return "Recording sensor data...";
        if(currentStep === 'uploadVideo') return "Analyzing video data...";
        if(currentStep === 'authenticating') return "Comparing patterns...";
    }
    if (appPhase === 'enrollment') {
        if (currentStep === 'idle') return "Click 'Record Sensor Data' to begin enrollment.";
        if (currentStep === 'recordSensor') return "Recording sensor data...";
        if (currentStep === 'uploadVideo') return "Sensor data recorded. Please upload a walking video.";
        if (currentStep === 'done') return "Enrollment complete! Ready for authentication.";
    }
    if (appPhase === 'authentication') {
        if(authResult) return authResult.reason;
        if(currentStep === 'done' && !authResult) return "Click 'Start Authentication' to try again.";
        if(currentStep === 'idle') return "Click 'Record Sensor Data' to begin authentication.";
        if(currentStep === 'recordSensor') return "Recording sensor data...";
        if(currentStep === 'uploadVideo') return "Sensor data recorded. Please upload a walking video to authenticate.";
        return "Ready to authenticate."
    }
    return "Welcome to GaitGuard.";
  }

  return (
    <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 flex flex-col gap-6">
        <GlassyCard>
          <div className="p-6 flex flex-col items-center justify-between text-center h-[28rem]">
             <h2 className="font-headline text-2xl font-bold">
              {appPhase === 'enrollment' ? 'Enrollment' : `Authentication for ${user?.displayName}`}
            </h2>
            <div className="flex-grow flex items-center justify-center">
              <AuthStatus
                isLoading={isLoading && currentStep !== 'uploadVideo'}
                authResult={authResult}
                phase={appPhase}
                step={currentStep}
              />
            </div>
             <div className="w-full px-4">
                <Progress value={getProgress()} className="h-2 mb-2" />
                <p className="text-sm text-muted-foreground min-h-[40px]">
                  {getStatusMessage()}
                </p>
             </div>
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
                        <Video className="h-10 w-10 text-muted-foreground mb-2" />
                        <p className="font-semibold text-muted-foreground">No Video Uploaded</p>
                        <p className="text-xs text-muted-foreground">Upload will be enabled at the correct step.</p>
                    </div>
                )}
             </div>
             <input type="file" ref={videoInputRef} className="hidden" accept="video/*" onChange={handleVideoUpload} />
              <Button 
                onClick={() => videoInputRef.current?.click()} 
                className="w-full mt-4" 
                variant="outline"
                disabled={isLoading || currentStep !== 'uploadVideo'}
              >
                <Upload className="mr-2 h-4 w-4" />
                {uploadedVideo ? "Change Video" : "Upload Walking Video"}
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
              <SensorChart title="Accelerometer" isAnimating={isAnimatingSensors} yDomain={[-15, 15]} />
              <SensorChart title="Gyroscope" isAnimating={isAnimatingSensors} yDomain={[-10, 10]} />
            </div>
          </div>
        </GlassyCard>
        
        <GlassyCard>
          <div className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="font-headline text-2xl font-bold mb-4">Control Panel</h2>
              </div>
                <button onClick={resetEnrollment} className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
                  <Redo className="h-3 w-3"/>
                  Reset & Start Over
                </button>
            </div>
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="w-full md:w-auto">
                    <Label htmlFor="fusion-strategy" className="font-headline text-sm mb-2 block">Fusion Strategy</Label>
                    <Select value={fusionStrategy} onValueChange={(value) => setFusionStrategy(value as FusionStrategy)} disabled={isButtonDisabled}>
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
                
                <div className="w-full md:w-auto">
                    {appPhase === 'enrollment' ? (
                        <GlowingButton onClick={handleStartSensorRecording} disabled={isButtonDisabled || currentStep !== 'idle'}>
                            <Play /> {isLoading && currentStep === 'recordSensor' ? 'Recording Sensors...' : 'Record Sensor Data'}
                        </GlowingButton>
                    ) : (
                        <GlowingButton onClick={() => { setAuthData({ sensorConfidence: null, poseConfidence: null }); setAuthResult(null); setCurrentStep('idle'); handleStartSensorRecording(); }} disabled={isButtonDisabled || (currentStep !== 'idle' && currentStep !== 'done')}>
                            <Fingerprint /> {isLoading ? "Authenticating..." : "Start Authentication"}
                        </GlowingButton>
                    )}
                </div>
            </div>
          </div>
        </GlassyCard>
      </div>
    </div>
  );
}
