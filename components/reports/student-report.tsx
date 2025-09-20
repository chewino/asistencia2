'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { Student, AttendanceRecord, Group } from '@/lib/data';
import { CheckCircle, XCircle, FileText, Shirt, Bot, Loader2, BarChart, PieChart, Volume2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { useState, useMemo } from 'react';
import { Button } from '../ui/button';
import {
  analyzeStudentReport,
  type StudentReportAnalysis,
} from '@/ai/flows/analyze-student-report-flow';
import { convertTextToSpeech } from '@/ai/flows/text-to-speech-flow';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Terminal } from 'lucide-react';
import {
  ResponsiveContainer,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Pie,
  Cell,
  BarChart as RechartsBarChart,
  PieChart as RechartsPieChart,
} from 'recharts';

const COLORS = {
  present: 'hsl(var(--chart-2))', // accent (orange)
  absent: 'hsl(var(--chart-5))', // destructive
  justified: 'hsl(var(--chart-4))',
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-background border p-2 rounded-lg shadow-lg">
        <p className="font-bold">{label}</p>
        {payload.map((pld: any) => (
            <p key={pld.dataKey} style={{ color: pld.fill }}>{`${pld.name}: ${pld.value}%`}</p>
        ))}
      </div>
    );
  }

  return null;
};


interface StudentReportProps {
  student: Student;
  attendanceRecords: AttendanceRecord[];
  groups: Group[];
}

export function StudentReport({
  student,
  attendanceRecords,
  groups,
}: StudentReportProps) {
  const studentGroups = groups.filter((g) =>
    g.studentIds.includes(student.id)
  );
  const [analysis, setAnalysis] = useState<StudentReportAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [audioDataUri, setAudioDataUri] = useState<string | null>(null);

  const overallStats = useMemo(() => {
    const total = attendanceRecords.length;
    if (total === 0) return [];
    const present = attendanceRecords.filter(r => r.status === 'present').length;
    const absent = attendanceRecords.filter(r => r.status === 'absent').length;
    const justified = attendanceRecords.filter(r => r.status === 'justified').length;

    return [
      { name: 'Presente', value: present, color: COLORS.present },
      { name: 'Ausente', value: absent, color: COLORS.absent },
      { name: 'Justificado', value: justified, color: COLORS.justified },
    ]
  }, [attendanceRecords]);

  const attendanceByGroup = useMemo(() => {
    return studentGroups.map(group => {
      const groupRecords = attendanceRecords.filter(r => r.groupId === group.id);
      const total = groupRecords.length;
      if (total === 0) return { name: group.name, Asistencia: 0 };
      const present = groupRecords.filter(r => r.status === 'present').length;
      return {
        name: group.name,
        Asistencia: Math.round((present / total) * 100),
      }
    });
  }, [attendanceRecords, studentGroups]);


  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    setAnalysis(null);
    setAudioDataUri(null);

    if (attendanceRecords.length === 0) {
      setAnalysisError('No hay registros de asistencia para analizar.');
      setIsAnalyzing(false);
      return;
    }

    try {
      // 1. Get the text analysis
      const recordsWithGroupNames = attendanceRecords.map((record) => {
        const group = groups.find((g) => g.id === record.groupId);
        return {
          ...record,
          groupName: group?.name || 'Desconocido',
        };
      });
      const analysisResult = await analyzeStudentReport(recordsWithGroupNames);
      setAnalysis(analysisResult);

      // 2. Convert the analysis to speech
      const fullTextToSpeak = `
        Resumen General: ${analysisResult.resumenGeneral}.
        Puntos Fuertes: ${analysisResult.puntosFuertes}.
        Áreas de Mejora: ${analysisResult.areasDeMejora}.
        Recomendación: ${analysisResult.recomendacion}.
      `;
      const audioResult = await convertTextToSpeech(fullTextToSpeak);
      setAudioDataUri(audioResult.audioDataUri);

    } catch (error) {
      console.error('Error analyzing report:', error);
      setAnalysisError(
        'No se pudo completar el análisis. Verifica la configuración de la API Key o inténtalo de nuevo más tarde.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="print-shadow-none print-border-none bg-muted/20">
        <CardHeader className="flex flex-row items-start sm:items-center justify-between">
          <div>
            <CardTitle className="text-2xl">
              Reporte de Estudiante: {student.name}
            </CardTitle>
            <CardDescription>
              Desglose visual y analítico de asistencias por cada materia.
            </CardDescription>
          </div>
          <Button onClick={handleAnalyze} disabled={isAnalyzing} className="print-hidden">
            {isAnalyzing ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Bot className="mr-2" />
            )}
            Analizar con IA
          </Button>
        </CardHeader>
        {(isAnalyzing || analysis || analysisError) && (
          <CardContent>
            {isAnalyzing && (
              <div className="flex items-center text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                <p>
                  La IA está analizando los datos y generando el audio. Esto puede tardar un momento...
                </p>
              </div>
            )}
            {analysisError && (
              <Alert variant="destructive">
                <Terminal className="h-4 w-4" />
                <AlertTitle>Error en el Análisis</AlertTitle>
                <AlertDescription>{analysisError}</AlertDescription>
              </Alert>
            )}
            {analysis && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl flex items-center gap-2">
                    <Bot /> Resumen Ejecutivo de IA
                  </CardTitle>
                   {audioDataUri && (
                     <div className="pt-2">
                        <audio controls className="w-full h-10">
                            <source src={audioDataUri} type="audio/wav" />
                            Tu navegador no soporta el elemento de audio.
                        </audio>
                     </div>
                   )}
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold">Resumen General</h4>
                    <p className="text-muted-foreground">{analysis.resumenGeneral}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Puntos Fuertes</h4>
                    <p className="text-muted-foreground">{analysis.puntosFuertes}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Áreas de Mejora</h4>
                    <p className="text-muted-foreground">{analysis.areasDeMejora}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Recomendación</h4>
                    <p className="text-muted-foreground">{analysis.recomendacion}</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </CardContent>
        )}
      </Card>

      {attendanceRecords.length > 0 && (
         <Card>
            <CardHeader>
                <CardTitle>Estadísticas Generales</CardTitle>
                <CardDescription>Visualización del comportamiento general del estudiante.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                 <div className="h-64">
                     <ResponsiveContainer width="100%" height="100%">
                          <RechartsPieChart>
                            <Pie
                                data={overallStats}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="value"
                                nameKey="name"
                                label={({ cx, cy, midAngle, innerRadius, outerRadius, value, index }) => {
                                    const RADIAN = Math.PI / 180;
                                    const radius = innerRadius + (outerRadius - innerRadius) * 1.2;
                                    const x = cx + radius * Math.cos(-midAngle * RADIAN);
                                    const y = cy + radius * Math.sin(-midAngle * RADIAN);

                                    return (
                                        <text x={x} y={y} fill="hsl(var(--foreground))" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
                                            {`${overallStats[index].name} (${value})`}
                                        </text>
                                    );
                                }}
                            >
                                {overallStats.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </RechartsPieChart>
                     </ResponsiveContainer>
                 </div>
                 <div className="h-64">
                     <ResponsiveContainer width="100%" height="100%">
                        <RechartsBarChart data={attendanceByGroup} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis unit="%" />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend />
                            <Bar dataKey="Asistencia" fill="hsl(var(--chart-1))" name="Asistencia" />
                        </RechartsBarChart>
                    </ResponsiveContainer>
                 </div>
            </CardContent>
         </Card>
      )}


      {studentGroups.length > 0 ? (
        studentGroups.map((group) => {
          const groupRecords = attendanceRecords.filter(r => r.groupId === group.id);
          if (groupRecords.length === 0) return null; // No renderizar si no hay datos para el grupo

          const sortedRecords = [...groupRecords].sort(
            (a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime()
          );

          return (
             <Card key={group.id} className="print-shadow-none print-border-none">
                <CardHeader>
                    <CardTitle>Historial Detallado: {group.name}</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Fecha</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>Uniforme</TableHead>
                        <TableHead>Justificación</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sortedRecords.map((record, index) => (
                        <TableRow key={index}>
                            <TableCell>
                            {format(parseISO(record.date), 'PPP', { locale: es })}
                            </TableCell>
                            <TableCell>
                            {record.status === 'present' && (
                                <Badge style={{ backgroundColor: COLORS.present, color: 'white' }}>
                                Presente
                                </Badge>
                            )}
                            {record.status === 'absent' && (
                                <Badge style={{ backgroundColor: COLORS.absent, color: 'white' }}>Ausente</Badge>
                            )}
                            {record.status === 'justified' && (
                                <Badge
                                style={{ backgroundColor: COLORS.justified, color: 'white' }}
                                >
                                Justificado
                                </Badge>
                            )}
                            </TableCell>
                            <TableCell>
                            {record.uniform ? 'Completo' : 'Incompleto'}
                            </TableCell>
                            <TableCell>{record.justification || 'N/A'}</TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                    </Table>
                </CardContent>
            </Card>
          )
        })
      ) : (
        <Card>
          <CardContent className="p-10 text-center text-muted-foreground">
            Este estudiante no está inscrito en ningún grupo actualmente.
          </CardContent>
        </Card>
      )}

      {attendanceRecords.length === 0 && studentGroups.length > 0 && (
        <Card>
          <CardContent className="p-10 text-center text-muted-foreground">
            No hay registros de asistencia para este estudiante en las materias
            inscritas.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
