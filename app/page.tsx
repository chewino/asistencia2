'use client';

import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/icons/logo';
import { GraduationCap, ShieldCheck, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { firebaseApp } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';

export default function RoleSelectionPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isTutorLoading, setIsTutorLoading] = useState(false);

  const handleTutorAccess = async () => {
    setIsTutorLoading(true);
    const auth = getAuth(firebaseApp);
    const email = 'efa157@hotmail.com';
    const password = '123456';

    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/reports');
    } catch (error) {
      console.error('Tutor auto-login failed:', error);
      toast({
        title: 'Error de Acceso',
        description:
          'No se pudo acceder a la sección de reportes. Contacta al administrador.',
        variant: 'destructive',
      });
      setIsTutorLoading(false);
    }
    // Don't set loading to false on success, as the page will redirect.
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="mb-10">
        <Logo width={200} height={160} />
      </div>
      <div className="w-full max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="flex flex-col">
          <CardHeader className="items-center text-center">
            <div className="p-4 bg-primary/10 rounded-full mb-4">
              <GraduationCap className="h-10 w-10 text-primary" />
            </div>
            <CardTitle className="font-headline text-2xl">
              Acceso Docente
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Inicia sesión para gestionar la asistencia y los grupos de tus
              estudiantes.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col items-center text-center">
            <p className="text-muted-foreground mb-6 flex-grow">
              Accede a tu panel para pasar lista, administrar grupos y ver
              reportes detallados.
            </p>
            <Button
              className="w-full mt-auto"
              onClick={() => router.push('/login')}
            >
              Iniciar Sesión
            </Button>
          </CardContent>
        </Card>
        <Card className="flex flex-col">
          <CardHeader className="items-center text-center">
            <div className="p-4 bg-accent/10 rounded-full mb-4">
              <ShieldCheck className="h-10 w-10 text-accent" />
            </div>
            <CardTitle className="font-headline text-2xl">
              Acceso Padre/Tutor
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Consulta el historial de asistencia y los reportes de tu
              estudiante.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col items-center text-center">
            <p className="text-muted-foreground mb-6 flex-grow">
              Busca por nombre para ver el reporte de asistencia detallado.
            </p>
            <Button
              className="w-full mt-auto"
              variant="outline"
              onClick={handleTutorAccess}
              disabled={isTutorLoading}
            >
              {isTutorLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Accediendo...
                </>
              ) : (
                'Ver Reportes'
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
