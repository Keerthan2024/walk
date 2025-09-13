// src/ai/flows/fuse-multimodal-data.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for fusing sensor and camera data to enhance authentication accuracy.
 *
 * - fuseMultimodalData - A function that fuses sensor and camera data using an LLM to assess confidence intervals.
 * - FuseMultimodalDataInput - The input type for the fuseMultimodalData function.
 * - FuseMultimodalDataOutput - The return type for the fuseMultimodalData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FuseMultimodalDataInputSchema = z.object({
  sensorData: z.string().describe('Accelerometer and gyroscope data.'),
  cameraPoseData: z.string().describe('Pose features extracted from the camera.'),
});
export type FuseMultimodalDataInput = z.infer<typeof FuseMultimodalDataInputSchema>;

const FuseMultimodalDataOutputSchema = z.object({
  authenticationDecision: z.enum(['Authorized', 'Unauthorized']).describe('The authentication decision based on fused data.'),
  confidenceScore: z.number().describe('The confidence score of the authentication decision (0-1).'),
  reasoning: z.string().describe('Explanation of the authentication decision based on the fused data.'),
});
export type FuseMultimodalDataOutput = z.infer<typeof FuseMultimodalDataOutputSchema>;

export async function fuseMultimodalData(input: FuseMultimodalDataInput): Promise<FuseMultimodalDataOutput> {
  return fuseMultimodalDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'fuseMultimodalDataPrompt',
  input: {schema: FuseMultimodalDataInputSchema},
  output: {schema: FuseMultimodalDataOutputSchema},
  prompt: `You are a security analyst responsible for fusing sensor and camera data to determine user authentication.

  Analyze the provided sensor data and camera pose data to make an authentication decision.
  Assess confidence intervals based on the quality and consistency of the data from both modalities.

  Sensor Data: {{{sensorData}}}
  Camera Pose Data: {{{cameraPoseData}}}

  Provide an authentication decision (Authorized/Unauthorized), a confidence score (0-1), and a brief explanation of your reasoning.

  Format your output as a JSON object with the following keys:
  - authenticationDecision: 'Authorized' or 'Unauthorized'
  - confidenceScore: A number between 0 and 1 representing the confidence in the decision.
  - reasoning: A short explanation of the reasoning behind the decision.
`,
});

const fuseMultimodalDataFlow = ai.defineFlow(
  {
    name: 'fuseMultimodalDataFlow',
    inputSchema: FuseMultimodalDataInputSchema,
    outputSchema: FuseMultimodalDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
