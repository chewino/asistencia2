import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// Initialize Firebase Admin SDK.
if (!getApps().length) {
  initializeApp();
}

// Export the initialized Firestore instance for use in other server-side files.
export const db = getFirestore();

export const ai = genkit({
  plugins: [googleAI({ apiKey: 'AIzaSyCjGnn7JGij3Pl9QSGDSYYZKvClTkMBY7w' })],
  model: 'googleai/gemini-2.5-flash',
});
