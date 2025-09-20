/**
 * @fileoverview Client-side data fetching functions for Firestore.
 * These functions are intended to be called from client components
 * where a user is already authenticated via the Firebase client SDK.
 */
import {
  getFirestore,
  collection,
  getDocs,
  DocumentData,
} from 'firebase/firestore';
import { firebaseApp } from '@/lib/firebase';
import type { ReportData, Student, Group, AttendanceRecord } from '@/lib/data';

// Helper function to fetch a collection and map docs from the client
async function fetchCollection<T extends DocumentData>(
  collectionName: string
): Promise<T[]> {
  const db = getFirestore(firebaseApp);
  const snapshot = await getDocs(collection(db, collectionName));
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as T));
}

/**
 * Fetches all necessary data for generating reports from the client side.
 * This requires the user to be authenticated on the client.
 * @returns {Promise<ReportData>} A promise that resolves to the report data.
 * @throws {Error} If fetching data fails.
 */
export async function getClientReportData(): Promise<ReportData> {
  try {
    // Fetch all data in parallel
    const [students, groups, attendanceRecords] = await Promise.all([
      fetchCollection<Student>('students'),
      fetchCollection<Group>('groups'),
      fetchCollection<AttendanceRecord>('attendanceRecords'),
    ]);

    // Sort students by name
    students.sort((a, b) => a.name.localeCompare(b.name));

    return {
      students,
      groups,
      attendanceRecords,
    };
  } catch (error) {
    console.error('Error fetching report data from client:', error);
    // Re-throw the error to be caught by the calling component
    throw new Error(
      'Failed to fetch report data. The user may not have permission.'
    );
  }
}
