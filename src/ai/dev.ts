import { config } from 'dotenv';
config();

import '@/ai/flows/determine-authentication-decision.ts';
import '@/ai/flows/analyze-pose-features.ts';
import '@/ai/flows/process-sensor-data.ts';
import '@/ai/flows/fuse-multimodal-data.ts';
import '@/ai/flows/record-gait-data.ts';
