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
  confidenceScore: z.number().describe('Confidence score of the extracted pattern.'),
});
export type ProcessSensorDataOutput = z.infer<typeof ProcessSensorDataOutputSchema>;

export async function processSensorData(input: ProcessSensorDataInput): Promise<ProcessSensorDataOutput> {
  return processSensorDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'processSensorDataPrompt',
  input: {schema: ProcessSensorDataInputSchema},
  output: {schema: ProcessSensorDataOutputSchema},
  prompt: `You are a sensor data analysis expert.

  Analyze the provided accelerometer and gyroscope data to identify walking patterns.
  Provide a description of the walking pattern and a confidence score (0-1) indicating the certainty of the identified pattern.

  Accelerometer Data: {{{accelerometerData}}}
  Gyroscope Data: {{{gyroscopeData}}}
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
