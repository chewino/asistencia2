import { RegisterForm } from '@/components/auth/register-form';
import { Logo } from '@/components/icons/logo';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 relative">
      <Button asChild variant="ghost" className="absolute top-4 left-4">
        <Link href="/login">
          <ArrowLeft className="mr-2" />
          Volver a Inicio de Sesión
        </Link>
      </Button>
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <RegisterForm />
      </div>
    </div>
  );
}
