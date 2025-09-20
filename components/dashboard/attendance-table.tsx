import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { type Student, type AttendanceRecord } from '@/lib/data';
import { StudentRow } from './student-row';
import { Dispatch, SetStateAction } from 'react';

export type AttendanceData = Record<
  string,
  Omit<AttendanceRecord, 'date'> & { studentId: string }
>;

interface AttendanceTableProps {
  students: Student[];
  attendanceData: AttendanceData;
  setAttendanceData: Dispatch<SetStateAction<AttendanceData>>;
  isLoading: boolean;
  isEditable: boolean;
}

export function AttendanceTable({
  students,
  attendanceData,
  setAttendanceData,
  isLoading,
  isEditable,
}: AttendanceTableProps) {
  const handleAttendanceChange = (
    studentId: string,
    field: keyof Omit<AttendanceRecord, 'date' | 'justification'>,
    value: any
  ) => {
    setAttendanceData((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: value,
      },
    }));
  };

  const handleJustificationChange = (studentId: string, value: string) => {
    setAttendanceData((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        justification: value,
      },
    }));
  };

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[150px] sm:w-[250px]">
              Estudiante
            </TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="w-[180px] sm:w-auto">Justificación</TableHead>
            <TableHead className="text-center">Uniforme</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell
                colSpan={4}
                className="text-center h-48 text-muted-foreground"
              >
                Cargando datos de asistencia...
              </TableCell>
            </TableRow>
          ) : students.length > 0 ? (
            students.map((student, index) => (
              <StudentRow
                key={student.id}
                student={student}
                index={index + 1}
                attendance={attendanceData[student.id]}
                onAttendanceChange={handleAttendanceChange}
                onJustificationChange={handleJustificationChange}
                isEditable={isEditable}
              />
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={4}
                className="text-center h-48 text-muted-foreground"
              >
                 No hay estudiantes en el grupo seleccionado.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
