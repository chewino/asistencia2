// This file contains only type definitions.
export type Student = {
  id: string;
  name: string;
};

export type Group = {
  id: string;
  name: string;
  studentIds: string[];
};

export type AttendanceRecord = {
  id?: string;
  studentId: string;
  groupId: string;
  date: string;
  status: 'present' | 'absent' | 'justified';
  justification?: string;
  uniform: boolean;
};

export type ReportData = {
  students: Student[];
  groups: Group[];
  attendanceRecords: AttendanceRecord[];
};
