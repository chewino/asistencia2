'use server';
/**
 * @fileOverview Un flujo de Genkit para analizar los registros de asistencia de un estudiante y proporcionar un resumen inteligente.
 *
 * - analyzeStudentReport: Analiza los registros de asistencia y devuelve un objeto con un resumen, puntos fuertes, áreas de mejora y recomendaciones.
 * - StudentReportAnalysis: El tipo de datos de salida del análisis.
 * - RecordsWithGroup: El tipo de datos de entrada, que incluye el nombre del grupo.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

// Define el esquema para un registro de asistencia individual que incluye el nombre del grupo.
const AttendanceRecordWithGroupSchema = z.object({
  date: z.string().describe('La fecha del registro en formato YYYY-MM-DD.'),
  status: z
    .enum(['present', 'absent', 'justified'])
    .describe('El estado de la asistencia.'),
  uniform: z.boolean().describe('Si el estudiante llevaba el uniforme correctamente.'),
  justification: z.string().optional().describe('La justificación si el estado es "justificado".'),
  groupName: z.string().describe('El nombre de la materia o grupo.'),
});

// Define el esquema para la entrada del flujo: un array de registros de asistencia.
const AnalyzeStudentReportInputSchema = z.array(AttendanceRecordWithGroupSchema);
export type RecordsWithGroup = z.infer<typeof AnalyzeStudentReportInputSchema>;


// Define el esquema para la salida del análisis de la IA.
const StudentReportAnalysisSchema = z.object({
  resumenGeneral: z
    .string()
    .describe(
      'Un resumen conciso del comportamiento general de asistencia del estudiante.'
    ),
  puntosFuertes: z
    .string()
    .describe('Identifica las áreas o materias donde el estudiante tiene una asistencia destacada.'),
  areasDeMejora: z
    .string()
    .describe(
      'Identifica patrones problemáticos, como ausencias recurrentes en ciertas materias o días.'
    ),
  recomendacion: z
    .string()
    .describe(
      'Una recomendación accionable para el docente o tutor, basada en el análisis.'
    ),
});
export type StudentReportAnalysis = z.infer<typeof StudentReportAnalysisSchema>;

/**
 * Llama al flujo de Genkit para analizar los registros de asistencia de un estudiante.
 * @param input Un array de registros de asistencia, cada uno con el nombre de su grupo.
 * @returns Una promesa que se resuelve con el análisis del reporte del estudiante.
 */
export async function analyzeStudentReport(input: RecordsWithGroup): Promise<StudentReportAnalysis> {
  return analyzeStudentReportFlow(input);
}

// Define el prompt que se enviará a Gemini.
const prompt = ai.definePrompt({
  name: 'analyzeStudentReportPrompt',
  input: { schema: AnalyzeStudentReportInputSchema },
  output: { schema: StudentReportAnalysisSchema },
  prompt: `Eres un consejero académico experto en un colegio de bachillerato. Tu tarea es analizar los registros de asistencia de un estudiante y proporcionar un resumen ejecutivo claro y útil para un docente o tutor.

    A continuación, recibirás una lista de registros de asistencia en formato JSON. Cada registro incluye la fecha, el estado ('presente', 'ausente', 'justificado'), si el uniforme estaba completo, y el nombre de la materia.

    Basándote en estos datos, realiza lo siguiente:
    1.  **Resumen General:** Proporciona un párrafo breve que resuma el patrón de asistencia general del estudiante. ¿Es consistente? ¿Hay alguna tendencia obvia?
    2.  **Puntos Fuertes:** Identifica cualquier aspecto positivo. Por ejemplo, asistencia perfecta en materias específicas, o un buen historial de uso de uniforme.
    3.  **Áreas de Mejora:** Señala los puntos débiles. Busca patrones como ausencias recurrentes en la misma materia, en un día específico de la semana, o problemas con el uniforme. Sé específico.
    4.  **Recomendación:** Ofrece un consejo práctico y accionable. Por ejemplo: "Se recomienda hablar con el estudiante sobre sus ausencias en la clase de Historia los lunes" o "Felicitar al estudiante por su excelente puntualidad en Matemáticas".

    Tu análisis debe ser objetivo y basarse únicamente en los datos proporcionados.

    Datos de asistencia:
    {{{json input}}}
    `,
});

// Define el flujo de Genkit.
const analyzeStudentReportFlow = ai.defineFlow(
  {
    name: 'analyzeStudentReportFlow',
    inputSchema: AnalyzeStudentReportInputSchema,
    outputSchema: StudentReportAnalysisSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('La IA no pudo generar un análisis del reporte.');
    }
    return output;
  }
);
