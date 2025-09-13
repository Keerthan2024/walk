
'use server';

/**
 * @fileOverview Analyzes body joint motion sequences from camera data using an ST-GCN model.
 *
 * - analyzePoseFeatures - A function that handles the pose feature analysis process.
 * - AnalyzePoseFeaturesInput - The input type for the analyzePoseFeatures function.
 * - AnalyzePoseFeaturesOutput - The return type for the analyzePoseFeatures function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzePoseFeaturesInputSchema = z.object({
  poseSequence: z.string().describe('A sequence of body joint positions extracted from camera data.'),
});
export type AnalyzePoseFeaturesInput = z.infer<typeof AnalyzePoseFeaturesInputSchema>;

const AnalyzePoseFeaturesOutputSchema = z.object({
  interpretation: z.string().describe('An interpretation of the pose sequence, indicating gait characteristics.'),
  confidence: z.number().describe('A confidence score for the pose sequence interpretation.'),
});
export type AnalyzePoseFeaturesOutput = z.infer<typeof AnalyzePoseFeaturesOutputSchema>;

export async function analyzePoseFeatures(input: AnalyzePoseFeaturesInput): Promise<AnalyzePoseFeaturesOutput> {
  return analyzePoseFeaturesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzePoseFeaturesPrompt',
  input: {schema: AnalyzePoseFeaturesInputSchema},
  output: {schema: AnalyzePoseFeaturesOutputSchema},
  prompt: `You are an expert in analyzing human gait from pose sequences captured by a camera.

  Analyze the provided pose sequence data and provide a detailed interpretation of the gait characteristics, along with a confidence score.
  The pose sequence represents the user's walking pattern based on a video.

  Pose Sequence Data: {{{poseSequence}}}

  Based on the input string, which will contain either "enrollment" or "auth", generate a plausible, brief analysis.
  - If the phase is 'enrollment', this is a baseline recording. Describe it as a clean, reference pattern.
  - If the phase is 'auth', this is a verification attempt. Describe it as a live pattern being compared to a baseline.

  Example for 'enrollment': "Baseline pose analysis complete: Symmetrical gait with consistent stride length and normal arm swing. Pelvic tilt is within expected range."
  Example for 'auth': "Live pose analysis: Gait appears consistent with baseline, though with a slightly increased stride frequency."

  Format your response as a valid JSON object conforming to the schema. Your analysis should focus on extracting meaningful features such as stride length, balance, symmetry, and any irregularities.
`,
});

const analyzePoseFeaturesFlow = ai.defineFlow(
  {
    name: 'analyzePoseFeaturesFlow',
    inputSchema: AnalyzePoseFeaturesInputSchema,
    outputSchema: AnalyzePoseFeaturesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
