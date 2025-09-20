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
import type { Student, Group, AttendanceRecord } from '@/lib/data';
import { CheckCircle, XCircle, FileText, Shirt, PersonStanding } from 'lucide-react';

interface GroupReportProps {
  group: Group;
  students: Student[];
  attendanceRecords: AttendanceRecord[];
}

export function GroupReport({
  group,
  students,
  attendanceRecords,
}: GroupReportProps) {
  const getStudentAttendance = (studentId: string) => {
    return attendanceRecords.filter((record) => record.studentId === studentId);
  };

  return (
    <Card className="print-shadow-none print-border-none">
      <CardHeader>
        <CardTitle>Reporte de Grupo: {group.name}</CardTitle>
        <CardDescription>
          Resumen de asistencias para todos los estudiantes del grupo.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Estudiante</TableHead>
              <TableHead className="text-center">Presente</TableHead>
              <TableHead className="text-center">Ausente</TableHead>
              <TableHead className="text-center">Justificado</TableHead>
              <TableHead className="text-center">Uniforme Completo</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map((student) => {
              const studentAttendance = getStudentAttendance(student.id);
              const presentCount = studentAttendance.filter(
                (r) => r.status === 'present'
              ).length;
              const absentCount = studentAttendance.filter(
                (r) => r.status === 'absent'
              ).length;
              const justifiedCount = studentAttendance.filter(
                (r) => r.status === 'justified'
              ).length;
              const uniformOkCount = studentAttendance.filter((r) => r.uniform).length;

              return (
                <TableRow key={student.id}>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell className="text-center">{presentCount}</TableCell>
                  <TableCell className="text-center">{absentCount}</TableCell>
                  <TableCell className="text-center">{justifiedCount}</TableCell>
                  <TableCell className="text-center">{uniformOkCount} / {studentAttendance.length}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
