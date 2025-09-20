'use client';
import { useState, useEffect } from 'react';
import { ReportGenerator } from '@/components/reports/report-generator';
import type { ReportData } from '@/lib/data';
import { getClientReportData } from '@/lib/data-fetching';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import { Logo } from '@/components/icons/logo';
import { getAuth, onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { firebaseApp } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

export default function ReportsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const auth = getAuth(firebaseApp);
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        router.push('/');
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
          console.error('Failed to load report data from client', e);
          setError(
            'No se pudieron cargar los datos. El acceso a los reportes puede estar restringido. Contacta al administrador.'
          );
        } finally {
          setIsLoading(false);
        }
      }
    }
    loadReportData();
  }, [user]);

  const handleSignOut = async () => {
    const auth = getAuth(firebaseApp);
    try {
      await signOut(auth);
      toast({
        title: 'Sesión Cerrada',
        description: 'Has vuelto a la página de inicio.',
      });
      router.push('/');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'No se pudo cerrar la sesión.',
        variant: 'destructive',
      });
    }
  };

  if (!user || (isLoading && !reportData)) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center p-10">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-4 mt-4">
          Autenticando y cargando datos de forma segura...
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 md:p-8">
      <div className="flex items-center justify-between mb-6 print-hidden">
        <div className="flex items-center gap-4">
          <Logo width={100} height={80} />
          <div>
            <h1 className="text-3xl font-bold tracking-tight font-headline">
              Consulta de Reportes
            </h1>
            <p className="text-muted-foreground">
              Busca un estudiante para ver su reporte de asistencia.
            </p>
          </div>
        </div>
        <Button onClick={handleSignOut} variant="outline">
          <LogOut className="mr-2" /> Salir de Reportes
        </Button>
      </div>

      <div className="w-full">
        {isLoading ? (
          <div className="flex items-center justify-center p-10">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-4">Cargando datos de forma segura...</p>
          </div>
        ) : error ? (
          <Alert variant="destructive">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Error de Permisos</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : (
          reportData && <ReportGenerator user={user} reportData={reportData} />
        )}
      </div>
    </div>
  );
}
