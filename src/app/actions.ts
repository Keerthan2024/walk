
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
      accelerometerData: "Series of accelerometer readings from 15 steps (enrollment)",
      gyroscopeData: "Series of gyroscope readings from 15 steps (enrollment)",
    };

    // The video data is now passed directly to the AI flow
    const poseData = {
      poseSequence: input.videoDataUri,
    };

    const [sensorResult, poseResult] = await Promise.all([
      processSensorData(mockSensorData),
      analyzePoseFeatures(poseData),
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
    
    // The video data is now passed directly to the AI flow
    const mockAuthPoseData = {
      poseSequence: input.videoDataUri,
    };

    // In a real app, the AI flow would do a more complex comparison.
    // Here, we simulate this by generating new analysis results.
    const [sensorResult, poseResult] = await Promise.all([
      processSensorData(mockAuthSensorData),
      analyzePoseFeatures(mockAuthPoseData),
    ]);
    
    // Simulate comparing the new data with the reference data.
    // We pass the new results to the decision flow. A real implementation would
    // pass both reference and new data for a more robust comparison model.
    const authInput: DetermineAuthenticationDecisionInput = {
      sensorConfidence: sensorResult.confidenceScore,
      poseConfidence: poseResult.confidence,
      fusionStrategy: input.fusionStrategy,
      threshold: 0.70, // Set threshold to 70% as requested
    };

    const finalDecision = await determineAuthenticationDecision(authInput);

    // The AI flow now handles the decision based on the threshold.
    if (finalDecision.authenticationDecision === "Authorized") {
        return {
            ...finalDecision,
            reason: `Pattern matched. Access granted. Confidence: ${(finalDecision.confidenceScore * 100).toFixed(1)}%`
        };
    } else {
        return {
            ...finalDecision,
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

