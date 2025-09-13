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
};

// Simulate a delay to make the loading state visible
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function runGaitAnalysis(
  input: RunGaitAnalysisInput
): Promise<DetermineAuthenticationDecisionOutput> {
  try {
    await wait(2000);

    const mockSensorData = {
      accelerometerData: "Series of accelerometer readings",
      gyroscopeData: "Series of gyroscope readings",
    };

    const mockPoseData = {
      poseSequence: "Sequence of detected body joint coordinates",
    };

    const [sensorResult, poseResult] = await Promise.all([
      processSensorData(mockSensorData),
      analyzePoseFeatures(mockPoseData),
      wait(1500)
    ]);

    const authInput: DetermineAuthenticationDecisionInput = {
      sensorConfidence: sensorResult.confidenceScore,
      poseConfidence: poseResult.confidence,
      fusionStrategy: input.fusionStrategy,
      threshold: 0.75,
    };

    const finalDecision = await determineAuthenticationDecision(authInput);

    return finalDecision;
  } catch (error) {
    console.error("Error during gait analysis:", error);
    // Return an "Unauthorized" decision in case of any error
    return {
      authenticationDecision: "Unauthorized",
      confidenceScore: 0,
      reason: "An unexpected error occurred during analysis.",
    };
  }
}
