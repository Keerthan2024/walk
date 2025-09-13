'use server';

/**
 * @fileOverview Simulates storing gait data for a person.
 *
 * - recordGaitData - Simulates saving gait data.
 * - RecordGaitDataInput - The input type for the recordGaitData function.
 * - RecordGaitDataOutput - The return type for the recordGaitData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecordGaitDataInputSchema = z.object({
  personName: z.string().describe('The name of the person whose gait data is being recorded.'),
  sensorConfidence: z.number().describe('Confidence score from sensor data.'),
  poseConfidence: z.number().describe('Confidence score from pose data.'),
});
export type RecordGaitDataInput = z.infer<typeof RecordGaitDataInputSchema>;

const RecordGaitDataOutputSchema = z.object({
  status: z.string().describe('The status of the recording, e.g., "Gait data for [personName] stored successfully."'),
});
export type RecordGaitDataOutput = z.infer<typeof RecordGaitDataOutputSchema>;

export async function recordGaitData(input: RecordGaitDataInput): Promise<RecordGaitDataOutput> {
  return recordGaitDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recordGaitDataPrompt',
  input: {schema: RecordGaitDataInputSchema},
  output: {schema: RecordGaitDataOutputSchema},
  prompt: `You are a data management system. A user has submitted gait data for a person.

  Person's Name: {{{personName}}}
  Sensor Confidence: {{{sensorConfidence}}}
  Pose Confidence: {{{poseConfidence}}}

  Acknowledge that the data has been stored. The status message should be: "Gait data for {{{personName}}} stored successfully."
`,
});

const recordGaitDataFlow = ai.defineFlow(
  {
    name: 'recordGaitDataFlow',
    inputSchema: RecordGaitDataInputSchema,
    outputSchema: RecordGaitDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
