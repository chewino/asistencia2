'use client';
import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Search } from 'lucide-react';
import { StudentReport } from './student-report';
import { GroupReport } from './group-report';
import type { User } from 'firebase/auth';
import type { ReportData } from '@/lib/data';

interface ReportGeneratorProps {
  user: User | null;
  reportData: ReportData;
}

export function ReportGenerator({ user, reportData }: ReportGeneratorProps) {
  const [reportType, setReportType] = useState<'student' | 'group'>('student');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    null
  );
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  const { students, groups, attendanceRecords } = reportData;

  const selectedStudent = useMemo(() => {
    return students.find((s) => s.id === selectedStudentId) || null;
  }, [students, selectedStudentId]);

  const selectedGroup = useMemo(() => {
    return groups.find((g) => g.id === selectedGroupId) || null;
  }, [groups, selectedGroupId]);

  const studentsInSelectedGroup = useMemo(() => {
    if (!selectedGroup) return [];
    return students.filter((s) => selectedGroup.studentIds.includes(s.id));
  }, [students, selectedGroup]);

  // When switching report type, reset selections
  const handleReportTypeChange = (v: 'student' | 'group') => {
    setReportType(v);
    setSelectedStudentId(null);
    setSelectedGroupId(null);
  };

  return (
    <div className="space-y-6">
      <Card className="print-hidden">
        <CardContent className="p-4 flex flex-col sm:flex-row gap-4">
          {user && user.email !== 'efa157@hotmail.com' && (
            <Select
              value={reportType}
              onValueChange={(v) => handleReportTypeChange(v as 'student' | 'group')}
            >
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Tipo de Reporte" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="student">Por Estudiante</SelectItem>
                <SelectItem value="group">Por Grupo</SelectItem>
              </SelectContent>
            </Select>
          )}

          {reportType === 'student' && (
             <Select
              value={selectedStudentId ?? ''}
              onValueChange={setSelectedStudentId}
            >
              <SelectTrigger className="w-full sm:w-[300px]">
                <SelectValue placeholder="Buscar estudiante..." />
              </SelectTrigger>
              <SelectContent>
                {students.map((student) => (
                  <SelectItem key={student.id} value={student.id}>
                    {student.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {reportType === 'group' &&
            user &&
            user.email !== 'efa157@hotmail.com' && (
              <Select
                value={selectedGroupId ?? ''}
                onValueChange={setSelectedGroupId}
              >
                <SelectTrigger className="w-full sm:w-[240px]">
                  <SelectValue placeholder="Seleccionar Grupo" />
                </SelectTrigger>
                <SelectContent>
                  {groups.map((group) => (
                    <SelectItem key={group.id} value={group.id}>
                      {group.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
        </CardContent>
      </Card>

      <div>
        <>
          {reportType === 'student' && selectedStudent && (
            <StudentReport
              student={selectedStudent}
              attendanceRecords={attendanceRecords.filter(
                (r) => r.studentId === selectedStudentId
              )}
              groups={groups}
            />
          )}
          {reportType === 'group' && selectedGroup && (
            <GroupReport
              group={selectedGroup}
              students={studentsInSelectedGroup}
              attendanceRecords={attendanceRecords.filter((r) =>
                selectedGroup.studentIds.includes(r.studentId)
              )}
            />
          )}
          {!selectedStudentId && !selectedGroupId && (
            <div className="text-center py-10 text-muted-foreground">
              <Search className="mx-auto h-12 w-12" />
              <p className="mt-4">
                {user && user.email !== 'efa15y7@hotmail.com'
                  ? 'Selecciona un tipo de reporte y un estudiante o grupo para comenzar.'
                  : 'Busca y selecciona un estudiante para ver su reporte.'}
              </p>
            </div>
          )}
        </>
      </div>
    </div>
  );
}
