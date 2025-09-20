'use client';
import { useState, type Dispatch, type SetStateAction, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { type Group, type Student } from '@/lib/data';
import { GroupManagementDialog } from './group-management-dialog';
import {
  Calendar as CalendarIcon,
  Users,
  Save,
  Book,
  CheckCircle,
} from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { AttendanceData } from './attendance-table';
import {
  getFirestore,
  writeBatch,
  doc,
} from 'firebase/firestore';
import { firebaseApp } from '@/lib/firebase';
import { isEqual } from 'lodash';

interface AttendanceControlsProps {
  date: Date | undefined;
  setDate: Dispatch<SetStateAction<Date | undefined>>;
  attendanceData: AttendanceData;
  originalAttendanceData: AttendanceData;
  groups: Group[];
  selectedGroupId: string | null;
  setSelectedGroupId: Dispatch<SetStateAction<string | null>>;
  allStudents: Student[];
  onSaveSuccess: () => void;
}

export function AttendanceControls({
  date,
  setDate,
  attendanceData,
  originalAttendanceData,
  groups,
  selectedGroupId,
  setSelectedGroupId,
  allStudents,
  onSaveSuccess,
}: AttendanceControlsProps) {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [isGroupManagementOpen, setIsGroupManagementOpen] = useState(false);
  const [showSavedIndicator, setShowSavedIndicator] = useState(false);

  // Determine if there are unsaved changes
  const hasChanges = useMemo(() => {
    // A simple deep comparison to check for changes.
    // For very large objects, a more optimized approach might be needed.
    return !isEqual(attendanceData, originalAttendanceData);
  }, [attendanceData, originalAttendanceData]);

  const handleSave = async () => {
    if (!date) {
      toast({
        title: 'Error',
        description: 'Por favor, selecciona una fecha.',
        variant: 'destructive',
      });
      return;
    }
    if (!selectedGroupId || selectedGroupId === 'all' || groups.length === 0) {
      toast({
        title: 'Error',
        description:
          'Por favor, selecciona un grupo válido para guardar la asistencia.',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    const db = getFirestore(firebaseApp);
    const batch = writeBatch(db);
    const selectedGroup = groups.find((g) => g.id === selectedGroupId);

    try {
      Object.values(attendanceData).forEach((record) => {
        // Only save records for students that are actually in the selected group
        if (selectedGroup?.studentIds.includes(record.studentId)) {
          const recordId = `${format(date, 'yyyy-MM-dd')}-${record.studentId
            }-${selectedGroupId}`;
          const docRef = doc(db, 'attendanceRecords', recordId);
          batch.set(docRef, {
            studentId: record.studentId,
            groupId: selectedGroupId,
            date: format(date, 'yyyy-MM-dd'),
            status: record.status,
            uniform: record.uniform,
            justification: record.justification || '',
          });
        }
      });

      await batch.commit();

      onSaveSuccess(); // Update original data state in parent

      // Show saved indicator
      setShowSavedIndicator(true);
      setTimeout(() => setShowSavedIndicator(false), 2000);

    } catch (error) {
      console.error('Error saving attendance:', error);
      toast({
        title: 'Error al Guardar',
        description:
          'No se pudo guardar la asistencia. Por favor, inténtalo de nuevo.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight font-headline">
            Asistencia
          </h1>
          <div className="text-muted-foreground flex items-center gap-4 mt-2 flex-wrap">
            <Select
              value={selectedGroupId ?? ''}
              onValueChange={setSelectedGroupId}
              disabled={isSaving}
            >
              <SelectTrigger className="w-full sm:w-[280px]">
                <div className="flex items-center gap-2">
                  <Book className="h-4 w-4" />
                  <SelectValue placeholder="Seleccionar Grupo/Materia" />
                </div>
              </SelectTrigger>
              <SelectContent>
                {groups.length === 0 ? (
                  <SelectItem value="no-groups" disabled>
                    Crea un grupo para empezar
                  </SelectItem>
                ) : (
                  <>
                    <SelectItem value="all">Todos los estudiantes</SelectItem>
                    {groups.map((group) => (
                      <SelectItem key={group.id} value={group.id}>
                        {group.name}
                      </SelectItem>
                    ))}
                  </>
                )}
              </SelectContent>
            </Select>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={'outline'}
                  disabled={isSaving}
                  className={cn(
                    'w-full sm:w-auto justify-start text-left font-normal',
                    !date && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? (
                    format(date, 'PPP', { locale: es })
                  ) : (
                    <span>Seleccionar fecha</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  initialFocus
                  locale={es}
                  disabled={isSaving}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
        <div className="flex gap-2 w-full sm:w-auto self-start sm:self-center">
          <Button
            variant="outline"
            onClick={() => setIsGroupManagementOpen(true)}
            className="flex-1 sm:flex-none"
            disabled={isSaving}
          >
            <Users />
            <span className="sm:hidden lg:inline-block ml-2">
              Administrar Grupos
            </span>
          </Button>

           <div className="flex items-center gap-2">
              {showSavedIndicator && (
                <div className="flex items-center gap-1 text-green-600 transition-opacity duration-300">
                    <CheckCircle className="h-5 w-5" />
                    <span className="text-sm font-medium">Guardado</span>
                </div>
              )}
              <Button
                onClick={handleSave}
                className="bg-primary text-primary-foreground hover:bg-primary/90 flex-1 sm:flex-none"
                disabled={isSaving || !hasChanges}
              >
                <Save />
                <span className="sm:hidden lg:inline-block ml-2">
                  {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                </span>
              </Button>
            </div>
        </div>
      </div>
      <GroupManagementDialog
        isOpen={isGroupManagementOpen}
        setIsOpen={setIsGroupManagementOpen}
        allStudents={allStudents}
      />
    </>
  );
}
