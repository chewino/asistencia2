'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { getFirestore, collection, addDoc } from 'firebase/firestore';
import { firebaseApp } from '@/lib/firebase';

export function RegisterForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    try {
      const db = getFirestore(firebaseApp);
      await addDoc(collection(db, 'pendingUsers'), {
        fullName,
        email,
        password, // Storing password this way is insecure. For a real app, use Firebase Auth triggers.
        status: 'pending',
        requestedAt: new Date(),
      });

      toast({
        title: 'Solicitud Enviada',
        description:
          'Tu solicitud ha sido enviada. Recibirás una notificación cuando el administrador la apruebe.',
      });
      router.push('/login');
    } catch (error) {
      console.error('Error sending registration request:', error);
      toast({
        title: 'Error',
        description: 'No se pudo enviar tu solicitud. Inténtalo de nuevo.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl font-headline">
          Solicitar Acceso de Docente
        </CardTitle>
        <CardDescription>
          Completa el formulario para solicitar tu cuenta.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Nombre Completo</Label>
            <Input
              id="fullName"
              type="text"
              placeholder="Tu nombre"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Correo Electrónico</Label>
            <Input
              id="email"
              type="email"
              placeholder="tu@correo.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            className="w-full bg-primary hover:bg-primary/90"
            disabled={isLoading}
          >
            {isLoading ? 'Enviando Solicitud...' : 'Solicitar Acceso'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
