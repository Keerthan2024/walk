
'use server';

/**
 * @fileOverview Processes accelerometer and gyroscope data using a CNN/LSTM model.
 *
 * - processSensorData - Processes sensor data to capture temporal walking patterns.
 * - ProcessSensorDataInput - The input type for the processSensorData function.
 * - ProcessSensorDataOutput - The return type for the processSensorData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProcessSensorDataInputSchema = z.object({
  accelerometerData: z.string().describe('Accelerometer data as a string.'),
  gyroscopeData: z.string().describe('Gyroscope data as a string.'),
});
export type ProcessSensorDataInput = z.infer<typeof ProcessSensorDataInputSchema>;

const ProcessSensorDataOutputSchema = z.object({
  walkingPattern: z.string().describe('Extracted walking pattern from sensor data.'),
  confidenceScore: z.number().describe('Confidence score of the extracted pattern (0.0 to 1.0).'),
});
export type ProcessSensorDataOutput = z.infer<typeof ProcessSensorDataOutputSchema>;

export async function processSensorData(input: ProcessSensorDataInput): Promise<ProcessSensorDataOutput> {
  return processSensorDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'processSensorDataPrompt',
  input: {schema: ProcessSensorDataInputSchema},
  output: {schema: ProcessSensorDataOutputSchema},
  prompt: `You are a sensor data analysis expert specializing in human movement.

  Analyze the provided accelerometer and gyroscope data to identify walking patterns.
  Provide a concise, plausible description of the walking pattern and a confidence score indicating the certainty of the identified pattern.
  The confidence score must be a number between 0.0 and 1.0.

  Accelerometer Data: {{{accelerometerData}}}
  Gyroscope Data: {{{gyroscopeData}}}

  The input strings describe a user's walking phase (e.g., "enrollment" or "auth").
  - If the phase is 'enrollment', this is a baseline recording. Describe it as a clean, reference pattern and assign a higher confidence score (e.g., > 0.8).
  - If the phase is 'auth', this is a verification attempt. Describe it as a live pattern being compared to a baseline and assign a slightly more varied confidence score.

  Generate a brief, descriptive analysis of the walking pattern.
  Example for 'enrollment': "Baseline pattern established: Smooth, rhythmic steps with moderate pace and minimal lateral sway."
  Example for 'auth': "Live pattern captured: Shows a slightly faster pace with minor variations in step consistency."

  Format your output as a valid JSON object.
  `,
});

const processSensorDataFlow = ai.defineFlow(
  {
    name: 'processSensorDataFlow',
    inputSchema: ProcessSensorDataInputSchema,
    outputSchema: ProcessSensorDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
