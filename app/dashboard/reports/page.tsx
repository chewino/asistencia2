'use client';
import { ReportGenerator } from '@/components/reports/report-generator';
import { getAuth, onAuthStateChanged, type User } from 'firebase/auth';
import { firebaseApp } from '@/lib/firebase';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { type ReportData } from '@/lib/data';
import { getClientReportData } from '@/lib/data-fetching';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';

export default function ReportsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const auth = getAuth(firebaseApp);
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        router.push('/login');
      }
    });

    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    async function loadReportData() {
      if (user) {
        setIsLoading(true);
        setError(null);
        try {
          const data = await getClientReportData();
          setReportData(data);
        } catch (e: any) {
          console.error('Failed to load report data', e);
          setError(
            e.message || 'Ocurrió un error al cargar los datos del reporte.'
          );
        } finally {
          setIsLoading(false);
        }
      }
    }
    loadReportData();
  }, [user]);

  if (!user || isLoading) {
    return (
      <div className="flex items-center justify-center p-10">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-4">Autenticando y cargando datos...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 md:p-8">
      <div className="flex items-center justify-between mb-6 print-hidden">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-headline">
            Generador de Reportes
          </h1>
          <p className="text-muted-foreground">
            Selecciona un grupo o busca un estudiante para ver su reporte.
          </p>
        </div>
      </div>

      <div className="w-full">
        {error ? (
          <Alert variant="destructive">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Error al Cargar</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : reportData ? (
          <ReportGenerator user={user} reportData={reportData} />
        ) : (
          <div className="flex items-center justify-center p-10">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-4">Cargando datos del reporte...</p>
          </div>
        )}
      </div>
    </div>
  );
}
