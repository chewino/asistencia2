'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, FileText } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { Logo } from '../icons/logo';
import { getAuth, onAuthStateChanged, type User } from 'firebase/auth';
import { firebaseApp } from '@/lib/firebase';
import { useState, useEffect } from 'react';

export function Nav({ isMobile = false }: { isMobile?: boolean }) {
  const pathname = usePathname();
  const { state } = useSidebar();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const auth = getAuth(firebaseApp);
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const links = [
    {
      href: '/dashboard',
      icon: Home,
      label: 'Asistencia',
      active: pathname === '/dashboard',
    },
    {
      href: '/dashboard/reports',
      icon: FileText,
      label: 'Reportes',
      active: pathname === '/dashboard/reports',
    },
  ];
  
  if (isLoading) {
    return null; // Or a loading skeleton
  }

  if (!user) {
    return null; // Don't render nav if not logged in
  }

  if (isMobile) {
    return (
      <nav className="grid gap-2 text-lg font-medium">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'flex items-center gap-4 px-2.5 rounded-lg',
              link.active
                ? 'text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <link.icon className="h-5 w-5" />
            {link.label}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <div className="flex h-full max-h-screen flex-col gap-2">
      <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Logo width={80} height={40} />
        </Link>
      </div>
      <div className="flex-1">
        <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
          {links.map((link) => (
            <Tooltip key={link.href}>
              <TooltipTrigger asChild>
                <Link
                  href={link.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                    link.active && 'bg-muted text-primary'
                  )}
                >
                  <link.icon className="h-4 w-4" />
                  {state === 'expanded' && link.label}
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right">{link.label}</TooltipContent>
            </Tooltip>
          ))}
        </nav>
      </div>
    </div>
  );
}
