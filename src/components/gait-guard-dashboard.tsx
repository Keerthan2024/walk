
"use client";

import { useState, useRef, useEffect } from "react";
import type { DetermineAuthenticationDecisionOutput } from "@/ai/flows/determine-authentication-decision";
import { recordSensorPattern, analyzeVideoPattern, runGaitAuthentication, saveGaitData } from "@/app/actions";
import { AuthStatus } from "@/components/ui/auth-status";
import { GlassyCard } from "@/components/ui/glassy-card";
import { GlowingButton } from "@/components/ui/glowing-button";
import { SensorChart } from "@/components/ui/sensor-chart";
import { Fingerprint, Footprints, BarChart, Redo, Square, Save, Camera, CameraOff } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { Input } from "./ui/input";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

type FusionStrategy = "feature-level" | "decision-level";
type AppPhase = "enrollment" | "authentication";
type Step = "idle" | "capturingSensor" | "recordSensor" | "captureVideo" | "analyzingVideo" | "authenticating" | "done";

type GaitData = {
    sensorConfidence: number | null;
    poseConfidence: number | null;
};

export function GaitGuardDashboard() {
  const [isLoading, setIsLoading] = useState(false);
  const [authResult, setAuthResult] = useState<DetermineAuthenticationDecisionOutput | null>(null);
  const [fusionStrategy, setFusionStrategy] = useState<FusionStrategy>("decision-level");
  
  const { toast } = useToast();
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const [personName, setPersonName] = useState("");

  const [appPhase, setAppPhase] = useState<AppPhase>("enrollment");
  const [currentStep, setCurrentStep] = useState<Step>("idle");

  const [referenceData, setReferenceData] = useState<GaitData>({ sensorConfidence: null, poseConfidence: null });
  const [authData, setAuthData] = useState<GaitData>({ sensorConfidence: null, poseConfidence: null });
  
  const [isAnimatingSensors, setIsAnimatingSensors] = useState(false);
  const [isCapturingVideo, setIsCapturingVideo] = useState(false);

  const [hasCameraPermission, setHasCameraPermission] = useState(false);

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast({
          variant: 'destructive',
          title: 'Camera Not Supported',
          description: 'Your browser does not support camera access.',
        });
        setHasCameraPermission(false);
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
          description: 'Please enable camera permissions in your browser settings to use this app.',
        });
      }
    };

    getCameraPermission();
    
    // Cleanup function to stop the camera stream
    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    };
  }, []);

  useEffect(() => {
    // When both parts of enrollment are complete, move to the 'done' step
    if (appPhase === 'enrollment' && referenceData.sensorConfidence !== null && referenceData.poseConfidence !== null) {
      setCurrentStep('done');
      handleSaveGaitData();
    }
  }, [referenceData]);

  useEffect(() => {
    // When both parts of auth data are collected, run final authentication
    if (appPhase === 'authentication' && authData.sensorConfidence !== null && authData.poseConfidence !== null && referenceData.sensorConfidence !== null && referenceData.poseConfidence !== null) {
      handleFinalAuthentication();
    }
  }, [authData]);

  const handleStartSensorCapture = () => {
    if (appPhase === 'enrollment' && !personName) {
      toast({
        variant: "destructive",
        title: "Name Required",
        description: "Please enter a name for the person being enrolled.",
      });
      return;
    }
    setCurrentStep('capturingSensor');
    setIsAnimatingSensors(true);
    toast({
      title: "Walk to Capture Data",
      description: "Please walk to capture sensor data, then click 'Stop Recording'.",
    });
  };

  const handleStopSensorCapture = async () => {
    setIsAnimatingSensors(false);
    setIsLoading(true);
    setCurrentStep('recordSensor');

    toast({
      title: "Processing Sensor Data...",
      description: `Analyzing your gait pattern from sensors.`,
    });

    try {
      const result = await recordSensorPattern(appPhase);
      if (appPhase === 'enrollment') {
        setReferenceData(prev => ({ ...prev, sensorConfidence: result.sensorConfidence }));
      } else {
        setAuthData(prev => ({ ...prev, sensorConfidence: result.sensorConfidence }));
      }
      setCurrentStep('captureVideo');
      toast({
        title: "Sensor Recording Complete!",
        description: "Next, please capture the video of your walk.",
        variant: "default"
      });
    } catch (e) {
      console.error(e);
      toast({
        variant: "destructive",
        title: "Sensor Processing Failed",
        description: "Could not analyze your sensor data. Please try again.",
      });
      setCurrentStep("idle");
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleStartVideoAnalysis = () => {
      setIsCapturingVideo(true);
      toast({
        title: "Capturing Video...",
        description: "Recording a short clip of your walk. Press 'Stop Capture' when done.",
      });
  }

  const handleStopVideoAnalysis = async () => {
      setIsCapturingVideo(false);
      setCurrentStep('analyzingVideo');
      setIsLoading(true);
      toast({
        title: "Analyzing Video...",
        description: "Extracting pose features from the captured video.",
      });

      // Simulate capturing video data as a data URI for the action
      const mockVideoDataUri = "data:video/webm;base64,mock_video_data";

      try {
        const result = await analyzeVideoPattern(mockVideoDataUri, appPhase);
        
        if (appPhase === 'enrollment') {
          setReferenceData(prev => ({ ...prev, poseConfidence: result.poseConfidence }));
        } else { // authentication
          setAuthData(prev => ({ ...prev, poseConfidence: result.poseConfidence }));
        }

      } catch(e) {
          console.error(e);
          toast({
            variant: "destructive",
            title: "Video Analysis Failed",
            description: "Could not analyze the video. Please try again.",
          });
          setCurrentStep('captureVideo'); // Allow re-capture
      } finally {
        setIsLoading(false);
      }
  }

  const handleSaveGaitData = async () => {
    if (!personName || referenceData.sensorConfidence === null || referenceData.poseConfidence === null) return;
    
    setIsLoading(true);
    try {
      const result = await saveGaitData(personName, referenceData.sensorConfidence, referenceData.poseConfidence);
      toast({
        title: "Enrollment Complete!",
        description: result.status,
      });
    } catch (e) {
        console.error(e);
        toast({
          variant: "destructive",
          title: "Storage Failed",
          description: "Could not save the enrolled gait pattern.",
        });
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
    }
  };
  
  const resetApp = () => {
    setAppPhase("enrollment");
    setCurrentStep("idle");
    setReferenceData({ sensorConfidence: null, poseConfidence: null });
    setAuthData({ sensorConfidence: null, poseConfidence: null });
    setAuthResult(null);
    setPersonName("");
    setIsAnimatingSensors(false);
    setIsCapturingVideo(false);
    setIsLoading(false);
    toast({
        title: "Application Reset",
        description: "You can now begin a new enrollment process.",
    });
  }
  
  const startNewAuthentication = () => {
      setAppPhase('authentication');
      setAuthData({ sensorConfidence: null, poseConfidence: null });
      setAuthResult(null);
      setCurrentStep('idle');
      toast({
          title: `Begin Authentication`,
          description: "Please walk to provide sensor and video data for authentication.",
      });
  }

  const getProgress = () => {
      let progress = 0;
      if (appPhase === 'enrollment') {
          if (currentStep === 'capturingSensor') progress = 10;
          if (currentStep === 'recordSensor' || (currentStep === 'captureVideo' && referenceData.sensorConfidence === null)) progress = 25;
          if (currentStep === 'captureVideo' && referenceData.sensorConfidence !== null) progress = 50;
          if (isCapturingVideo || currentStep === 'analyzingVideo') progress = 75;
          if (currentStep === 'done') progress = 100;
      } else { // authentication
          if (currentStep === 'capturingSensor') progress = 10;
          if (currentStep === 'recordSensor' || (currentStep === 'captureVideo' && authData.sensorConfidence === null)) progress = 25;
          if (currentStep === 'captureVideo' && authData.sensorConfidence !== null) progress = 50;
          if (isCapturingVideo || currentStep === 'analyzingVideo') progress = 65;
          if (currentStep === 'authenticating') progress = 85;
          if (currentStep === 'done' && authResult) progress = 100;
      }
      return progress;
  }
  
  const getStatusMessage = () => {
    if (appPhase === 'enrollment') {
        if (currentStep === 'idle') return "Enter name and click 'Start Recording'.";
        if (currentStep === 'capturingSensor') return "Walk to capture data, then press 'Stop'.";
        if (isLoading && currentStep === 'recordSensor') return "Analyzing sensor data...";
        if (currentStep === 'captureVideo' && referenceData.sensorConfidence === null) return "Processing sensor data...";
        if (currentStep === 'captureVideo') return "Sensor data recorded. Please capture a walking video.";
        if (isCapturingVideo) return "Capturing video... press 'Stop Capture' when done.";
        if (isLoading && currentStep === 'analyzingVideo') return "Analyzing enrollment video...";
        if (currentStep === 'done' && isLoading) return `Enrolling ${personName}...`;
        if (currentStep === 'done' && !isLoading) return `Enrollment for ${personName} complete!`;
    }
    if (appPhase === 'authentication') {
        if (authResult) return authResult.reason;
        if (currentStep === 'idle') return "Click 'Start Authentication' to begin.";
        if (currentStep === 'capturingSensor') return "Walk to capture authentication data.";
        if (isLoading && currentStep === 'recordSensor') return "Analyzing sensor data...";
        if (currentStep === 'captureVideo' && authData.sensorConfidence === null) return "Processing sensor data...";
        if (currentStep === 'captureVideo') return "Sensor data recorded. Capture a video to authenticate.";
        if (isCapturingVideo) return "Capturing video... press 'Stop Capture' when done.";
        if (isLoading && currentStep === 'analyzingVideo') return "Analyzing authentication video...";
        if (isLoading && currentStep === 'authenticating') return "Comparing patterns and running AI analysis...";
        if (currentStep === 'done' && !authResult) return "Ready for a new authentication attempt.";
        return "Ready to authenticate."
    }
    return "Welcome to GaitGuard.";
  }

  const isControlButtonDisabled = isLoading || (appPhase === 'authentication' && referenceData.poseConfidence === null);

  const renderMainButton = () => {
    // Enrollment Phase
    if (appPhase === 'enrollment') {
      if (currentStep === 'idle') {
        return (
          <GlowingButton onClick={handleStartSensorCapture} disabled={isControlButtonDisabled || !personName}>
            <Footprints /> Start Recording
          </GlowingButton>
        )
      }
      if (currentStep === 'capturingSensor') {
        return (
          <GlowingButton onClick={handleStopSensorCapture} disabled={isLoading}>
            <Square /> Stop Recording
          </GlowingButton>
        )
      }
      if (currentStep === 'done') {
        return (
          <GlowingButton onClick={startNewAuthentication} disabled={isLoading}>
            <Fingerprint /> Proceed to Authentication
          </GlowingButton>
        )
      }
      return null; // No button during processing steps
    }

    // Authentication Phase
    if (appPhase === 'authentication') {
      if (currentStep === 'idle') {
          return (
            <GlowingButton onClick={handleStartSensorCapture} disabled={isControlButtonDisabled}>
              <Fingerprint /> Start Authentication
            </GlowingButton>
          )
      }
      if (currentStep === 'capturingSensor') {
        return (
          <GlowingButton onClick={handleStopSensorCapture} disabled={isLoading}>
            <Square /> Stop Recording
          </GlowingButton>
        )
      }
      if (currentStep === 'done' && authResult) {
        return (
          <GlowingButton onClick={startNewAuthentication} disabled={isLoading}>
            <Fingerprint /> Authenticate Again
          </GlowingButton>
        )
      }
      return null; // No button during processing steps
    }
  }


  return (
    <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 flex flex-col gap-6">
        <GlassyCard>
          <div className="p-6 flex flex-col items-center justify-between text-center h-auto min-h-[28rem]">
             <h2 className="font-headline text-2xl font-bold">
              {appPhase === 'enrollment' ? 'Enrollment Process' : `Authentication for ${personName || 'Enrolled User'}`}
            </h2>
            <div className="flex-grow flex items-center justify-center my-4">
              <AuthStatus
                isLoading={isLoading}
                authResult={authResult}
                phase={appPhase}
                step={currentStep}
              />
            </div>
             <div className="w-full px-4">
                <Progress value={getProgress()} className="h-2 mb-2" />
                <p className="text-sm text-muted-foreground min-h-[40px] flex items-center justify-center text-center">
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
             </div>
             <div className="flex justify-center items-center h-48 bg-background/50 rounded-md overflow-hidden relative">
                <video ref={videoRef} className={`w-full h-full object-cover ${hasCameraPermission ? '' : 'hidden'}`} autoPlay muted playsInline />
                { !hasCameraPermission && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 text-center p-4">
                        <CameraOff className="h-10 w-10 text-muted-foreground mb-2" />
                        <p className="font-semibold text-muted-foreground">Camera Access Required</p>
                        <p className="text-xs text-muted-foreground">Enable camera permissions to continue.</p>
                    </div>
                )}
                { hasCameraPermission && isCapturingVideo && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <div className="w-8 h-8 rounded-full bg-red-500 animate-pulse"></div>
                    </div>
                )}
             </div>

              {currentStep === 'captureVideo' && !isCapturingVideo && (
                <Button 
                    onClick={handleStartVideoAnalysis} 
                    className="w-full mt-4"
                    disabled={isLoading || !hasCameraPermission}
                >
                    <Camera className="mr-2 h-4 w-4" />
                    Start Video Capture
                </Button>
              )}

              {currentStep === 'captureVideo' && isCapturingVideo && (
                <Button 
                    onClick={handleStopVideoAnalysis} 
                    className="w-full mt-4" 
                    variant="destructive"
                    disabled={isLoading}
                >
                    <Square className="mr-2 h-4 w-4" />
                    Stop Capture
                </Button>
              )}

              {currentStep !== 'captureVideo' && (
                <Button className="w-full mt-4" variant="outline" disabled>
                    <Camera className="mr-2 h-4 w-4" />
                    Video Capture
                </Button>
              )}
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
                <button onClick={resetApp} className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
                  <Redo className="h-3 w-3"/>
                  Reset & Start Over
                </button>
            </div>

            {appPhase === 'enrollment' && (
                <div className="mb-4">
                    <Label htmlFor="person-name" className="font-headline text-sm mb-2 block">Person Name</Label>
                    <Input id="person-name" placeholder="Enter name for enrollment" value={personName} onChange={(e) => setPersonName(e.target.value)} disabled={currentStep !== 'idle'}/>
                </div>
            )}

            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="w-full md:w-auto">
                    <Label htmlFor="fusion-strategy" className="font-headline text-sm mb-2 block">Fusion Strategy</Label>
                    <Select value={fusionStrategy} onValueChange={(value) => setFusionStrategy(value as FusionStrategy)} disabled={isControlButtonDisabled}>
                        <SelectTrigger id="fusion-strategy" className="w-full md:w-[200px] bg-background/50">
                            <SelectValue placeholder="Select strategy" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="decision-level">Decision-Level</SelectItem>
                            <SelectItem value="feature-level">Feature-Level</SelectItem>
                        </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-2">Choose how AI combines data sources.</p>
                </div>
                
                <div className="w-full md:w-auto flex items-center justify-center">
                  {renderMainButton()}
                </div>
            </div>
          </div>
        </GlassyCard>
      </div>
    </div>
  );
}

    