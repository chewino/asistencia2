'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { type ApprovedUser } from './admin-dashboard';
import { Separator } from '../ui/separator';

interface EditUserDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  user: ApprovedUser | null;
  onUpdate: (user: ApprovedUser) => void;
}

export function EditUserDialog({
  isOpen,
  setIsOpen,
  user,
  onUpdate,
}: EditUserDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState('');
  const [status, setStatus] = useState<'Activo' | 'Inactivo'>('Activo');

  useEffect(() => {
    if (user) {
      setName(user.name);
      setStatus(user.status);
    }
  }, [user]);

  const handleSaveChanges = () => {
    if (!name) {
      toast({
        title: 'Nombre requerido',
        description: 'El nombre no puede estar vacío.',
        variant: 'destructive',
      });
      return;
    }
    if (!user) return;
    
    setIsLoading(true);
    onUpdate({
        ...user,
        name,
        status,
    });
    setIsLoading(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar Usuario</DialogTitle>
          <DialogDescription>
            Actualiza la información del usuario. Haz clic en guardar cuando termines.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Nombre
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="email" className="text-right">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              value={user?.email || ''}
              className="col-span-3"
              disabled
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="status" className="text-right">
              Estado
            </Label>
            <Select value={status} onValueChange={(value: 'Activo' | 'Inactivo') => setStatus(value)}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Seleccionar estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Activo">Activo</SelectItem>
                <SelectItem value="Inactivo">Inactivo</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)} disabled={isLoading}>
            Cancelar
          </Button>
          <Button onClick={handleSaveChanges} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? 'Guardando...' : 'Guardar Cambios'}
          </Button>
        </DialogFooter>

        <Separator />

        <div className='space-y-2 pt-2'>
            <DialogHeader>
                <DialogTitle className='text-base'>Cambiar Contraseña</DialogTitle>
            </DialogHeader>
             <p className='text-sm text-muted-foreground'>
                Por motivos de seguridad, la reasignación de contraseñas debe realizarse a través de la funcionalidad "Olvidé mi contraseña" en la pantalla de inicio o directamente en la Consola de Firebase.
            </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
