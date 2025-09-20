'use server';
/**
 * @fileOverview Un flujo de Genkit para convertir texto a voz utilizando la API de Google.
 *
 * - convertTextToSpeech: Convierte una cadena de texto en un archivo de audio WAV codificado en Base64.
 * - TextToSpeechOutput: El tipo de datos de salida, que contiene el audio como un data URI.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'zod';
import wav from 'wav';

// Define el esquema para la salida del flujo.
const TextToSpeechOutputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      'El audio generado como un data URI en formato WAV y codificado en Base64.'
    ),
});
export type TextToSpeechOutput = z.infer<typeof TextToSpeechOutputSchema>;

/**
 * Llama al flujo de Genkit para convertir texto en voz.
 * @param textToSpeak El texto que se convertirá en audio.
 * @returns Una promesa que se resuelve con el data URI del audio.
 */
export async function convertTextToSpeech(
  textToSpeak: string
): Promise<TextToSpeechOutput> {
  return textToSpeechFlow(textToSpeak);
}

/**
 * Convierte un buffer de audio PCM a formato WAV y lo codifica en Base64.
 * @param pcmData Buffer con los datos de audio en formato PCM.
 * @returns Una promesa que se resuelve con la cadena Base64 del archivo WAV.
 */
async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs: any[] = [];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

// Define el flujo de Genkit.
const textToSpeechFlow = ai.defineFlow(
  {
    name: 'textToSpeechFlow',
    inputSchema: z.string(),
    outputSchema: TextToSpeechOutputSchema,
  },
  async (query) => {
    const { media } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' }, // Voz masculina amigable
          },
        },
      },
      prompt: query,
    });

    if (!media) {
      throw new Error('La IA no pudo generar el audio.');
    }

    // El data URI viene en formato 'data:audio/pcm;base64,...'
    // Extraemos solo los datos Base64.
    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    
    // Convertimos el audio PCM a formato WAV.
    const wavBase64 = await toWav(audioBuffer);

    return {
      audioDataUri: 'data:audio/wav;base64,' + wavBase64,
    };
  }
);
