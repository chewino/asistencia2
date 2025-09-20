'use client';

import type { Student, AttendanceRecord } from '@/lib/data';
import { TableCell, TableRow } from '@/components/ui/table';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Check, X, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

type AttendanceStatus = 'present' | 'absent' | 'justified';

interface StudentRowProps {
  student: Student;
  index: number;
  attendance: Omit<AttendanceRecord, 'date'>;
  onAttendanceChange: (studentId: string, field: keyof Omit<AttendanceRecord, 'date' | 'justification'>, value: any) => void;
  onJustificationChange: (studentId: string, value: string) => void;
  isEditable: boolean;
}

export function StudentRow({ student, index, attendance, onAttendanceChange, onJustificationChange, isEditable }: StudentRowProps) {

  const status = attendance?.status ?? 'present';
  const uniform = attendance?.uniform ?? true;

  return (
    <TableRow className="align-top">
      <TableCell className="font-medium pt-5">{`${index}. ${student.name}`}</TableCell>
      <TableCell>
        <RadioGroup
          value={status}
          onValueChange={(value: AttendanceStatus) => onAttendanceChange(student.id, 'status', value)}
          className="flex flex-col sm:flex-row gap-4"
          disabled={!isEditable}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="present" id={`present-${student.id}`} />
            <Label
              htmlFor={`present-${student.id}`}
              className={cn(
                'flex items-center gap-2',
                isEditable ? 'cursor-pointer' : 'cursor-default',
                status === 'present' && 'text-green-600 font-semibold'
              )}
            >
              <Check className="h-4 w-4" /> Presente
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="absent" id={`absent-${student.id}`} />
            <Label
               htmlFor={`absent-${student.id}`}
               className={cn(
                 'flex items-center gap-2',
                 isEditable ? 'cursor-pointer' : 'cursor-default',
                 status === 'absent' && 'text-red-600 font-semibold'
               )}
            >
              <X className="h-4 w-4" /> Ausente
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="justified" id={`justified-${student.id}`} />
            <Label
              htmlFor={`justified-${student.id}`}
              className={cn(
                'flex items-center gap-2',
                 isEditable ? 'cursor-pointer' : 'cursor-default',
                status === 'justified' && 'text-amber-600 font-semibold'
              )}
            >
              <FileText className="h-4 w-4" /> Justificado
            </Label>
          </div>
        </RadioGroup>
      </TableCell>
      <TableCell>
        {status === 'justified' && (
          <Textarea
            placeholder="Motivo de la justificación..."
            className="transition-all"
            value={attendance.justification || ''}
            onChange={(e) => onJustificationChange(student.id, e.target.value)}
            disabled={!isEditable}
          />
        )}
      </TableCell>
      <TableCell className="text-center pt-5">
        <Switch
          checked={uniform}
          onCheckedChange={(value) => onAttendanceChange(student.id, 'uniform', value)}
          aria-label="Revisión de uniforme"
          disabled={!isEditable}
        />
      </TableCell>
    </TableRow>
  );
}
