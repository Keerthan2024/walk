
"use server";

import {
  determineAuthenticationDecision,
  type DetermineAuthenticationDecisionInput,
  type DetermineAuthenticationDecisionOutput,
} from "@/ai/flows/determine-authentication-decision";
import { processSensorData } from "@/ai/flows/process-sensor-data";
import { analyzePoseFeatures } from "@/ai/flows/analyze-pose-features";
import { recordGaitData } from "@/ai/flows/record-gait-data";

type FusionStrategy = "feature-level" | "decision-level";

// Step 1: Record Sensor Data (for both enrollment and auth)
export async function recordSensorPattern(phase: 'enrollment' | 'auth'): Promise<{ sensorConfidence: number }> {
  try {
    // Simulate a delay to make the loading state visible
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const mockSensorData = {
      accelerometerData: `Series of accelerometer readings from ${phase === 'enrollment' ? '15' : '10'} steps (${phase})`,
      gyroscopeData: `Series of gyroscope readings from ${phase === 'enrollment' ? '15' : '10'} steps (${phase})`,
    };

    const sensorResult = await processSensorData(mockSensorData);
    
    return {
      sensorConfidence: sensorResult.confidenceScore,
    };
  } catch (error) {
    console.error(`Error during ${phase} sensor recording:`, error);
    throw new Error("Failed to record sensor data.");
  }
}

// Step 2: Analyze Pose Data from video (for both enrollment and auth)
export async function analyzeVideoPattern(videoDataUri: string, phase: 'enrollment' | 'auth'): Promise<{ poseConfidence: number }> {
    try {
        // Simulate a delay for video analysis
        await new Promise(resolve => setTimeout(resolve, 2000));

        const poseData = {
          poseSequence: `Video data received for ${phase} analysis.`, // Simplified for simulation
        };

        const poseResult = await analyzePoseFeatures(poseData);
        
        return {
            poseConfidence: poseResult.confidence
        };

    } catch(error) {
        console.error(`Error during ${phase} video analysis:`, error);
        throw new Error("Failed to analyze video data.");
    }
}


// Step 3: Run final authentication by comparing new data to reference data
export async function runGaitAuthentication(
  fusionStrategy: FusionStrategy,
  referenceData: { sensorConfidence: number; poseConfidence: number },
  authData: { sensorConfidence: number; poseConfidence: number }
): Promise<DetermineAuthenticationDecisionOutput> {
  try {
    const authInput: DetermineAuthenticationDecisionInput = {
      sensorConfidence: authData.sensorConfidence,
      poseConfidence: authData.poseConfidence,
      fusionStrategy: fusionStrategy,
      threshold: 0.70, // Set threshold to 70% as requested
    };

    const finalDecision = await determineAuthenticationDecision(authInput);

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

export async function saveGaitData(personName: string, sensorConfidence: number, poseConfidence: number): Promise<{ status: string }> {
    try {
        const result = await recordGaitData({ personName, sensorConfidence, poseConfidence });
        return result;
    } catch(error) {
        console.error("Error saving gait data:", error);
        throw new Error("Failed to save gait data.");
    }
}

    