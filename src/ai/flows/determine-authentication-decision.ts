'use server';

/**
 * @fileOverview Determines if the user is authorized or unauthorized based on fused data.
 *
 * - determineAuthenticationDecision - A function that determines user authentication status.
 * - DetermineAuthenticationDecisionInput - The input type for the determineAuthenticationDecision function.
 * - DetermineAuthenticationDecisionOutput - The return type for the determineAuthenticationDecision function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetermineAuthenticationDecisionInputSchema = z.object({
  sensorConfidence: z
    .number()
    .describe(
      'Confidence score (0-1) from sensor data analysis (CNN/LSTM model).'
    ),
  poseConfidence: z
    .number()
    .describe(
      'Confidence score (0-1) from pose feature analysis (ST-GCN model).'
    ),
  fusionStrategy: z
    .enum(['feature-level', 'decision-level'])
    .describe(
      'The fusion strategy used to combine sensor and pose data. Valid options: feature-level, decision-level'
    ),
  threshold: z
    .number()
    .default(0.75)
    .describe(
      'The threshold above which the user is considered authorized. Default: 0.75.'
    ),
});
export type DetermineAuthenticationDecisionInput =
  z.infer<typeof DetermineAuthenticationDecisionInputSchema>;

const DetermineAuthenticationDecisionOutputSchema = z.object({
  authenticationDecision: z.enum(['Authorized', 'Unauthorized']).describe('The authentication decision based on the fused data.'),
  confidenceScore: z.number().describe('The overall confidence score (0-1) of the authentication decision.'),
  reason: z.string().describe('Explanation of why the decision was made.'),
});
export type DetermineAuthenticationDecisionOutput =
  z.infer<typeof DetermineAuthenticationDecisionOutputSchema>;

export async function determineAuthenticationDecision(
  input: DetermineAuthenticationDecisionInput
): Promise<DetermineAuthenticationDecisionOutput> {
  return determineAuthenticationDecisionFlow(input);
}

const determineAuthenticationDecisionPrompt = ai.definePrompt({
  name: 'determineAuthenticationDecisionPrompt',
  input: {schema: DetermineAuthenticationDecisionInputSchema},
  output: {schema: DetermineAuthenticationDecisionOutputSchema},
  prompt: `You are a security analyst determining user authentication based on fused sensor and pose data.

  Here's the data:
  - Sensor Confidence: {{{sensorConfidence}}}
  - Pose Confidence: {{{poseConfidence}}}
  - Fusion Strategy: {{{fusionStrategy}}}
  - Authentication Threshold: {{{threshold}}}

  Determine if the user is 'Authorized' or 'Unauthorized' based on the provided data.
  The user should be authorized only if the confidence score exceeds the defined threshold.

  Consider the fusion strategy when combining the sensor and pose confidences. If it's feature-level, both modalities contribute equally. If it's decision-level, apply weighted averaging based on modality reliability.
  Make sure the confidence score is on the range of 0-1.

  Provide a confidence score representing the probability of a match and provide a reason that explains the decision.

  Output:
  - authenticationDecision (Authorized/Unauthorized)
  - confidenceScore (0-1)
  - reason (Explanation of the decision)
  `,
});

const determineAuthenticationDecisionFlow = ai.defineFlow(
  {
    name: 'determineAuthenticationDecisionFlow',
    inputSchema: DetermineAuthenticationDecisionInputSchema,
    outputSchema: DetermineAuthenticationDecisionOutputSchema,
  },
  async input => {
    const {
      sensorConfidence,
      poseConfidence,
      fusionStrategy,
      threshold,
    } = input;

    // Fusion logic
    let confidenceScore: number;

    if (fusionStrategy === 'feature-level') {
      // Simple average for feature-level fusion
      confidenceScore = (sensorConfidence + poseConfidence) / 2;
    } else {
      // Weighted average for decision-level fusion (assuming equal weights for now)
      confidenceScore = (sensorConfidence + poseConfidence) / 2;
    }

    const authenticationDecision = confidenceScore >= threshold ? 'Authorized' : 'Unauthorized';
    const reason = authenticationDecision === 'Authorized'
      ? `User authorized. Confidence score (${confidenceScore.toFixed(2)}) exceeds threshold (${threshold}).`
      : `User unauthorized. Confidence score (${confidenceScore.toFixed(2)}) does not exceed threshold (${threshold}).`;

    const {output} = await determineAuthenticationDecisionPrompt({
      ...input,
      confidenceScore,
      authenticationDecision,
      reason,
    });

    return {
      authenticationDecision: output!.authenticationDecision,
      confidenceScore: output!.confidenceScore,
      reason: output!.reason,
    };
  }
);
