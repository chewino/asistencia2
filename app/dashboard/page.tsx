'use client';

import { AdminDashboard } from '@/components/dashboard/admin-dashboard';
import { AttendanceControls } from '@/components/dashboard/attendance-controls';
import {
  AttendanceTable,
  type AttendanceData,
} from '@/components/dashboard/attendance-table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Suspense, useState, useEffect, useCallback, useMemo } from 'react';
import { type Student, type Group } from '@/lib/data';
import { getAuth, onAuthStateChanged, type User } from 'firebase/auth';
import {
  getFirestore,
  collection,
  onSnapshot,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import { firebaseApp } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info } from 'lucide-react';

// Helper to create a deep copy of attendance data
const deepCopy = (data: any) => JSON.parse(JSON.stringify(data));

function DashboardContent() {
  const [students, setStudents] = useState<Student[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  
  // State for current attendance data being edited
  const [attendanceData, setAttendanceData] = useState<AttendanceData>({});
  // State for the original attendance data loaded from Firestore
  const [originalAttendanceData, setOriginalAttendanceData] = useState<AttendanceData>({});

  const [currentDate, setCurrentDate] = useState<Date | undefined>(new Date());
  const [user, setUser] = useState<User | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [isLoadingStudents, setIsLoadingStudents] = useState(true);
  const [isLoadingAttendance, setIsLoadingAttendance] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const router = useRouter();

  // Effect for user authentication
  useEffect(() => {
    const auth = getAuth(firebaseApp);
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        router.push('/login');
      }
      setIsLoadingUser(false);
    });
    return () => unsubscribe();
  }, [router]);

  // Effect for fetching students and groups (only after user is authenticated)
  useEffect(() => {
    if (!user) return; // Wait for user to be authenticated

    const db = getFirestore(firebaseApp);
    const studentsUnsub = onSnapshot(
      collection(db, 'students'),
      (snapshot) => {
        const studentList = snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as Student)
        );
        // Sort students by name
        studentList.sort((a, b) => a.name.localeCompare(b.name));
        setStudents(studentList);
        setIsLoadingStudents(false);
      }
    );
    const groupsUnsub = onSnapshot(collection(db, 'groups'), (snapshot) => {
      const groupList = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() } as Group)
      );
      setGroups(groupList);
      // Set a default selected group if none is selected
      if (!selectedGroupId && groupList.length > 0) {
        setSelectedGroupId(groupList[0].id);
      }
    });

    return () => {
      studentsUnsub();
      groupsUnsub();
    };
  }, [user, selectedGroupId]);

  // Filter students based on selected group
  const filteredStudents = useMemo(() => {
    if (!selectedGroupId || selectedGroupId === 'all') {
      return students;
    }
    const selectedGroup = groups.find((g) => g.id === selectedGroupId);
    if (!selectedGroup) {
      return []; // Return empty if group not found or while loading
    }
    return students.filter((s) => selectedGroup.studentIds.includes(s.id));
  }, [students, groups, selectedGroupId]);

  // Callback to set up attendance data
  const initializeAttendanceForDate = useCallback(
    (records: any[], studentList: Student[]) => {
      const initialData: AttendanceData = {};
      studentList.forEach((student) => {
        const record = records.find((r) => r.studentId === student.id);
        initialData[student.id] = record
          ? {
              studentId: student.id,
              status: record.status,
              uniform: record.uniform,
              justification: record.justification,
            }
          : {
              studentId: student.id,
              status: 'present',
              uniform: true,
              justification: '',
            };
      });
      // Set both editing and original state
      setAttendanceData(deepCopy(initialData));
      setOriginalAttendanceData(deepCopy(initialData));
    },
    []
  );

  // Effect for fetching attendance data when date or students change
  useEffect(() => {
    if (
      !user ||
      !currentDate ||
      !selectedGroupId ||
      selectedGroupId === 'all'
    ) {
      // Clear data if no valid selection or user
      setAttendanceData({});
      setOriginalAttendanceData({});
      setIsNewRecord(false);
      return;
    }

    const fetchAttendance = async () => {
      setIsLoadingAttendance(true);
      const db = getFirestore(firebaseApp);
      const dateString = format(currentDate, 'yyyy-MM-dd');
      const q = query(
        collection(db, 'attendanceRecords'),
        where('date', '==', dateString),
        where('groupId', '==', selectedGroupId)
      );

      try {
        const querySnapshot = await getDocs(q);
        const records = querySnapshot.docs.map((doc) => doc.data());

        if (records.length > 0) {
          setIsNewRecord(false);
          initializeAttendanceForDate(records, filteredStudents);
        } else {
          setIsNewRecord(true);
          initializeAttendanceForDate([], filteredStudents);
        }
      } catch (error) {
        console.error('Error fetching attendance records:', error);
        setIsNewRecord(true);
      } finally {
        setIsLoadingAttendance(false);
      }
    };

    if (filteredStudents.length > 0) {
      fetchAttendance();
    } else {
      initializeAttendanceForDate([], []);
      setIsNewRecord(false);
    }
  }, [
    user,
    currentDate,
    selectedGroupId,
    filteredStudents,
    initializeAttendanceForDate,
  ]);
  
  // Callback to be passed to controls to reset state after saving
  const onSaveSuccess = () => {
     setOriginalAttendanceData(deepCopy(attendanceData));
  }


  if (isLoadingUser || !user) {
    return <div>Cargando...</div>;
  }

  const isAdmin = user.email === 'efa157@gmail.com';

  if (isAdmin) {
    return <AdminDashboard />;
  }

  return (
    <div className="space-y-4">
      <AttendanceControls
        date={currentDate}
        setDate={setCurrentDate}
        attendanceData={attendanceData}
        originalAttendanceData={originalAttendanceData}
        groups={groups}
        selectedGroupId={selectedGroupId}
        setSelectedGroupId={setSelectedGroupId}
        allStudents={students}
        onSaveSuccess={onSaveSuccess}
      />
      <Card>
        <CardHeader>
          <CardTitle>Lista de Estudiantes</CardTitle>
        </CardHeader>
        <CardContent>
          {isNewRecord && (
            <Alert className="mb-4">
              <Info className="h-4 w-4" />
              <AlertTitle>Nuevo Registro de Asistencia</AlertTitle>
              <AlertDescription>
                No hay datos para esta fecha. Los cambios que realices se guardarán como un nuevo registro.
              </AlertDescription>
            </Alert>
          )}
          <AttendanceTable
            students={filteredStudents}
            attendanceData={attendanceData}
            setAttendanceData={setAttendanceData}
            isLoading={isLoadingAttendance}
            isEditable={true} // Table is now always editable
          />
        </CardContent>
      </Card>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
