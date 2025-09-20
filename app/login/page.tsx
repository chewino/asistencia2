import { LoginForm } from '@/components/auth/login-form';
import { Logo } from '@/components/icons/logo';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 relative">
       <Button asChild variant="ghost" className="absolute top-4 left-4">
        <Link href="/">
          <ArrowLeft className="mr-2" />
          Volver
        </Link>
      </Button>
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <LoginForm />
        <Separator className="my-6" />
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-2">¿Nuevo docente?</p>
          <Button asChild variant="outline" className="w-full">
            <Link href="/register">
              Solicitar Acceso
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
