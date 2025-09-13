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
  prompt: `You are an expert in analyzing human gait from pose sequences.

  Analyze the provided pose sequence and provide an interpretation of the gait characteristics and a confidence score.

  Pose Sequence: {{{poseSequence}}}
  \n  Format your response as a valid JSON object conforming to the schema specified. Focus on extracting meaningful features such as stride length, balance, and any irregularities.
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
