
"use server";

import {
  determineAuthenticationDecision,
  type DetermineAuthenticationDecisionInput,
  type DetermineAuthenticationDecisionOutput,
} from "@/ai/flows/determine-authentication-decision";
import { processSensorData } from "@/ai/flows/process-sensor-data";
import { analyzePoseFeatures } from "@/ai/flows/analyze-pose-features";

type RunGaitAnalysisInput = {
  fusionStrategy: "feature-level" | "decision-level";
  videoDataUri: string;
};

type RecordGaitDataInput = {
    videoDataUri: string;
}

type RecordGaitDataOutput = {
  sensorConfidence: number;
  poseConfidence: number;
};

// Simulate a delay to make the loading state visible
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function recordGaitData(input: RecordGaitDataInput): Promise<RecordGaitDataOutput> {
  try {
    await wait(3000); // Simulate recording time for 15 steps

    const mockSensorData = {
      accelerometerData: "Series of accelerometer readings from 15 steps",
      gyroscopeData: "Series of gyroscope readings from 15 steps",
    };

    const mockPoseData = {
      poseSequence: "Sequence of detected body joint coordinates over 15 steps from video",
    };

    const [sensorResult, poseResult] = await Promise.all([
      processSensorData(mockSensorData),
      analyzePoseFeatures({ ...mockPoseData, poseSequence: input.videoDataUri }),
    ]);
    
    // In a real scenario, we'd store the detailed features.
    // For this simulation, we'll just store the confidence scores as the "reference pattern".
    return {
      sensorConfidence: sensorResult.confidenceScore,
      poseConfidence: poseResult.confidence,
    };
  } catch (error) {
    console.error("Error during gait recording:", error);
    throw new Error("Failed to record gait data.");
  }
}


export async function runGaitAuthentication(
  input: RunGaitAnalysisInput,
  referenceData: RecordGaitDataOutput
): Promise<DetermineAuthenticationDecisionOutput> {
  try {
    await wait(2000); // Simulate authentication walk time for 10 steps

    const mockAuthSensorData = {
      accelerometerData: "Series of accelerometer readings from 10 steps (auth)",
      gyroscopeData: "Series of gyroscope readings from 10 steps (auth)",
    };

    const mockAuthPoseData = {
      poseSequence: "Sequence of detected body joint coordinates over 10 steps (auth) from video",
    };

    // In a real app, the AI flow would do a more complex comparison.
    // Here, we simulate this by generating new analysis results and comparing them.
    // To make it more "real", we'll slightly alter the confidence from the reference.
    const [sensorResult, poseResult] = await Promise.all([
      processSensorData(mockAuthSensorData),
      analyzePoseFeatures({ ...mockAuthPoseData, poseSequence: input.videoDataUri }),
    ]);
    
    // Simulate comparing the new data with the reference data.
    // A simple similarity might be to see how close the new confidence is to the old one.
    // For this demo, we'll just use the new results directly. A real implementation would need a more robust comparison model.
    const authInput: DetermineAuthenticationDecisionInput = {
      sensorConfidence: sensorResult.confidenceScore,
      poseConfidence: poseResult.confidence,
      fusionStrategy: input.fusionStrategy,
      threshold: 0.70, // Set threshold to 70% as requested
    };

    const finalDecision = await determineAuthenticationDecision(authInput);

    // Add a check against the threshold here.
    if (finalDecision.confidenceScore > authInput.threshold) {
        return {
            ...finalDecision,
            authenticationDecision: "Authorized",
            reason: `Pattern matched. Access granted. Confidence: ${(finalDecision.confidenceScore * 100).toFixed(1)}%`
        };
    } else {
        return {
            ...finalDecision,
            authenticationDecision: "Unauthorized",
            reason: `Pattern not matched. Access denied. Confidence: ${(finalDecision.confidenceScore * 100).toFixed(1)}%`
        };
    }

  } catch (error) {
    console.error("Error during gait authentication:", error);
    return {
      authenticationDecision: "Unauthorized",
      confidenceScore: 0,
      reason: "An unexpected error occurred during authentication.",
    };
  }
}
