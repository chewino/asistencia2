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
import { type Group, type Student } from '@/lib/data';
import { useEffect, useState, useMemo } from 'react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Trash2, UserPlus, X, Loader2, Users } from 'lucide-react';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  deleteDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  onSnapshot,
  writeBatch,
} from 'firebase/firestore';
import { firebaseApp } from '@/lib/firebase';
import { cn } from '@/lib/utils';
import { ScrollArea } from '../ui/scroll-area';
import { Separator } from '../ui/separator';
import { Checkbox } from '../ui/checkbox';
import { Textarea } from '../ui/textarea';

export function GroupManagementDialog({
  isOpen,
  setIsOpen,
  allStudents: initialAllStudents,
}: {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  allStudents: Student[];
}) {
  const { toast } = useToast();
  const [groups, setGroups] = useState<Group[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>(initialAllStudents);
  const [isLoadingGroups, setIsLoadingGroups] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAddingAll, setIsAddingAll] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentList, setNewStudentList] = useState('');
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>('all');

  // Sort students alphabetically by name
  const sortedStudents = useMemo(() => {
    return [...allStudents].sort((a, b) => a.name.localeCompare(b.name));
  }, [allStudents]);

  // Fetch initial data for groups and listen for real-time updates
  useEffect(() => {
    if (!isOpen) return;

    const db = getFirestore(firebaseApp);

    // Listener for groups
    const groupsUnsub = onSnapshot(
      collection(db, 'groups'),
      (snapshot) => {
        const groupList = snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as Group)
        );
        setGroups(groupList);
        setIsLoadingGroups(false);
      },
      (error) => {
        console.error('Error fetching groups:', error);
        toast({
          title: 'Error',
          description: 'No se pudieron cargar los grupos.',
          variant: 'destructive',
        });
        setIsLoadingGroups(false);
      }
    );

    // Listener for students
    const studentsUnsub = onSnapshot(
      collection(db, 'students'),
      (snapshot) => {
        const studentList = snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as Student)
        );
        setAllStudents(studentList);
      }
    );

    return () => {
      groupsUnsub();
      studentsUnsub();
    };
  }, [isOpen, toast]);

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) {
      toast({
        title: 'Error',
        description: 'El nombre del grupo no puede estar vacío.',
        variant: 'destructive',
      });
      return;
    }
    setIsProcessing(true);
    const db = getFirestore(firebaseApp);
    try {
      await addDoc(collection(db, 'groups'), {
        name: newGroupName.trim(),
        studentIds: [],
      });
      toast({ title: 'Éxito', description: 'Grupo creado.' });
      setNewGroupName('');
    } catch (error) {
      console.error('Error creating group:', error);
      toast({
        title: 'Error',
        description: 'No se pudo crear el grupo.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    if (
      !window.confirm(
        '¿Estás seguro de que quieres eliminar este grupo? Esta acción no se puede deshacer.'
      )
    )
      return;

    setIsProcessing(true);
    const db = getFirestore(firebaseApp);
    try {
      await deleteDoc(doc(db, 'groups', groupId));
      toast({ title: 'Éxito', description: 'Grupo eliminado.' });
      if (selectedGroupId === groupId) {
        setSelectedGroupId('all');
      }
    } catch (error) {
      console.error('Error deleting group:', error);
      toast({
        title: 'Error',
        description: 'No se pudo eliminar el grupo.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStudentToggleInGroup = async (studentId: string, isInGroup: boolean) => {
    if (!selectedGroupId || selectedGroupId === 'all') return;

    const db = getFirestore(firebaseApp);
    const groupRef = doc(db, 'groups', selectedGroupId);

    try {
      await updateDoc(groupRef, {
        studentIds: isInGroup
          ? arrayRemove(studentId)
          : arrayUnion(studentId),
      });
    } catch (error) {
      console.error('Error updating student membership:', error);
      toast({
        title: 'Error',
        description: 'No se pudo actualizar la pertenencia del estudiante.',
        variant: 'destructive',
      });
    }
  };

  const handleCreateStudent = async () => {
    if (!newStudentName.trim()) {
      toast({
        title: 'Error',
        description: 'El nombre del estudiante no puede estar vacío.',
        variant: 'destructive',
      });
      return;
    }
    setIsProcessing(true);
    const db = getFirestore(firebaseApp);
    try {
      await addDoc(collection(db, 'students'), { name: newStudentName.trim() });
      toast({ title: 'Éxito', description: 'Estudiante agregado.' });
      setNewStudentName('');
    } catch (error) {
      console.error('Error creating student:', error);
      toast({
        title: 'Error',
        description: 'No se pudo agregar al estudiante.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreateMultipleStudents = async () => {
    const studentNames = newStudentList
      .split('\n')
      .map((name) => name.trim())
      .filter(Boolean);

    if (studentNames.length === 0) {
      toast({
        title: 'Error',
        description: 'La lista de nombres de estudiantes está vacía.',
        variant: 'destructive',
      });
      return;
    }
    setIsProcessing(true);
    const db = getFirestore(firebaseApp);
    const batch = writeBatch(db);

    studentNames.forEach((name) => {
      const studentRef = doc(collection(db, 'students'));
      batch.set(studentRef, { name });
    });

    try {
      await batch.commit();
      toast({
        title: 'Éxito',
        description: `${studentNames.length} estudiantes fueron agregados.`,
      });
      setNewStudentList('');
    } catch (error) {
      console.error('Error creating multiple students:', error);
      toast({
        title: 'Error',
        description: 'No se pudieron agregar los estudiantes.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };


  const handleDeleteStudent = async (studentId: string) => {
    if (
      !window.confirm(
        '¿Estás seguro de que quieres eliminar a este estudiante de la lista maestra? Esta acción no se puede deshacer y lo eliminará de todos los grupos.'
      )
    )
      return;

    setIsProcessing(true);
    const db = getFirestore(firebaseApp);
    const batch = writeBatch(db);

    // 1. Remove student from all groups
    const groupsWithStudent = groups.filter((g) =>
      g.studentIds.includes(studentId)
    );
    groupsWithStudent.forEach((group) => {
      const groupRef = doc(db, 'groups', group.id);
      batch.update(groupRef, { studentIds: arrayRemove(studentId) });
    });

    // 2. Delete student from students collection
    const studentRef = doc(db, 'students', studentId);
    batch.delete(studentRef);

    try {
      await batch.commit();
      toast({ title: 'Éxito', description: 'Estudiante eliminado del sistema.' });
    } catch (error) {
      console.error('Error deleting student:', error);
      toast({
        title: 'Error',
        description: 'No se pudo eliminar al estudiante.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const selectedGroup = useMemo(() => {
    return groups.find((g) => g.id === selectedGroupId);
  }, [groups, selectedGroupId]);

  const studentsInGroup = useMemo(() => {
    return selectedGroup
      ? sortedStudents.filter((s) => selectedGroup.studentIds.includes(s.id))
      : [];
  }, [selectedGroup, sortedStudents]);

  const studentsNotInGroup = useMemo(() => {
    return selectedGroup
      ? sortedStudents.filter((s) => !selectedGroup.studentIds.includes(s.id))
      : [];
  }, [selectedGroup, sortedStudents]);

  const handleAddAllStudentsToGroup = async () => {
    if (!selectedGroup || studentsNotInGroup.length === 0) return;

    setIsAddingAll(true);
    const db = getFirestore(firebaseApp);
    const groupRef = doc(db, 'groups', selectedGroup.id);
    const studentIdsToAdd = studentsNotInGroup.map((s) => s.id);

    try {
      await updateDoc(groupRef, {
        studentIds: arrayUnion(...studentIdsToAdd),
      });
      toast({
        title: 'Éxito',
        description: `Se agregaron ${studentIdsToAdd.length} estudiantes a ${selectedGroup.name}.`,
      });
    } catch (error) {
      console.error('Error adding all students to group:', error);
      toast({
        title: 'Error',
        description: 'No se pudieron agregar los estudiantes al grupo.',
        variant: 'destructive',
      });
    } finally {
      setIsAddingAll(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-5xl h-auto md:h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Administrar Grupos y Estudiantes</DialogTitle>
          <DialogDescription>
            Crea grupos, agrega estudiantes y gestiona tu lista maestra. Las acciones se guardan automáticamente.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 flex flex-col md:flex-row min-h-0 py-4 gap-6">
          {/* Left Panel: Groups List */}
          <div className="flex flex-col gap-2 border-b md:border-b-0 md:border-r pb-4 md:pb-0 md:pr-4 w-full md:w-1/3">
            <div className="px-2">
              <Label htmlFor="new-group-name">Crear Grupo</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="new-group-name"
                  placeholder="Nombre del nuevo grupo"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  disabled={isProcessing}
                />
                <Button
                  onClick={handleCreateGroup}
                  size="icon"
                  disabled={isProcessing || !newGroupName.trim()}
                >
                  {isProcessing ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <PlusCircle />
                  )}
                </Button>
              </div>
            </div>
            <Separator className="my-4" />
            <ScrollArea className="flex-1">
              <div className="flex flex-col gap-1 pr-2">
                <div
                  className={cn(
                    'flex items-center justify-between w-full rounded-md group cursor-pointer p-2',
                    selectedGroupId === 'all'
                      ? 'bg-secondary'
                      : 'hover:bg-muted'
                  )}
                  onClick={() => setSelectedGroupId('all')}
                >
                  <div className="flex-1 text-left truncate">
                    <Users className="mr-2 inline-block h-4 w-4" /> Todos los
                    Estudiantes ({allStudents.length})
                  </div>
                </div>
                {isLoadingGroups ? (
                  <Loader2 className="animate-spin mx-auto my-4" />
                ) : (
                  groups.map((group) => (
                    <div
                      key={group.id}
                      className={cn(
                        'flex items-center justify-between w-full rounded-md group',
                        selectedGroupId === group.id ? 'bg-secondary' : ''
                      )}
                    >
                      <div
                        className="flex-1 text-left p-2 truncate cursor-pointer hover:bg-muted rounded-l-md"
                        onClick={() => setSelectedGroupId(group.id)}
                      >
                        {group.name} ({group.studentIds.length})
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 opacity-0 group-hover:opacity-100 rounded-r-md"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteGroup(group.id);
                        }}
                        disabled={isProcessing}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Right Panel: Content */}
          <div className="w-full md:w-2/3 flex flex-col min-h-0">
            {selectedGroupId === 'all' ? (
              // Master Student Management View
              <div className="flex flex-col gap-4 h-full">
                <Label>Lista Maestra de Estudiantes</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="new-student-name">Añadir un estudiante</Label>
                    <div className="flex gap-2">
                       <Input
                          id="new-student-name"
                          placeholder="Nombre del nuevo estudiante"
                          value={newStudentName}
                          onChange={(e) => setNewStudentName(e.target.value)}
                          disabled={isProcessing}
                        />
                        <Button
                          onClick={handleCreateStudent}
                          disabled={isProcessing || !newStudentName.trim()}
                        >
                          {isProcessing ? (
                            <Loader2 className="animate-spin mr-2" />
                          ) : (
                            <UserPlus className="mr-2" />
                          )}{' '}
                          Agregar
                        </Button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                     <Label htmlFor="new-student-list">Añadir varios estudiantes</Label>
                     <div className="flex gap-2">
                        <Textarea
                          id="new-student-list"
                          placeholder="Un nombre por línea..."
                          value={newStudentList}
                          onChange={(e) => setNewStudentList(e.target.value)}
                          disabled={isProcessing}
                          className="h-[80px]"
                        />
                        <Button
                          onClick={handleCreateMultipleStudents}
                          disabled={isProcessing || !newStudentList.trim()}
                        >
                          {isProcessing ? (
                            <Loader2 className="animate-spin mr-2" />
                          ) : (
                            <UserPlus className="mr-2" />
                          )}{' '}
                          Agregar
                        </Button>
                     </div>
                  </div>
                </div>

                <Separator />
                <ScrollArea className="flex-1 border rounded-md">
                  <div className="p-2 space-y-1">
                    {sortedStudents.length > 0 ? (
                      sortedStudents.map((student) => (
                        <div
                          key={student.id}
                          className="flex justify-between items-center p-2 hover:bg-muted/50 group rounded-md"
                        >
                          <span className="text-sm font-medium">
                            {student.name}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 opacity-0 group-hover:opacity-100"
                            onClick={() => handleDeleteStudent(student.id)}
                            disabled={isProcessing}
                          >
                            <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                          </Button>
                        </div>
                      ))
                    ) : (
                      <p className="p-4 text-center text-muted-foreground">
                        No hay estudiantes en el sistema.
                      </p>
                    )}
                  </div>
                </ScrollArea>
              </div>
            ) : selectedGroup ? (
              // Group Student Assignment View
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full min-h-0">
                <div className="flex flex-col gap-2 min-h-0">
                  <h3 className="font-semibold">
                    Estudiantes en "{selectedGroup.name}" ({studentsInGroup.length})
                  </h3>
                  <ScrollArea className="flex-1 border rounded-md p-2 min-h-[200px]">
                    <div className="space-y-1">
                       {studentsInGroup.length > 0 ? (
                        studentsInGroup.map((student) => (
                          <div
                            key={student.id}
                            className="flex justify-between items-center p-1 hover:bg-muted/50 group rounded-md"
                          >
                            <span className="text-sm font-medium">
                              {student.name}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 opacity-0 group-hover:opacity-100"
                              onClick={() => handleStudentToggleInGroup(student.id, true)}
                            >
                              <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                            </Button>
                          </div>
                        ))
                      ) : (
                        <p className="p-4 text-center text-muted-foreground text-sm">
                          Aún no hay estudiantes en este grupo.
                        </p>
                      )}
                    </div>
                  </ScrollArea>
                </div>
                <div className="flex flex-col gap-2 min-h-0">
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold">
                      Estudiantes Disponibles ({studentsNotInGroup.length})
                    </h3>
                    {studentsNotInGroup.length > 0 && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleAddAllStudentsToGroup}
                        disabled={isAddingAll}
                      >
                        {isAddingAll && (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        {isAddingAll ? 'Agregando...' : 'Añadir Todos'}
                      </Button>
                    )}
                  </div>
                  <ScrollArea className="flex-1 border rounded-md p-2 min-h-[200px]">
                    <div className="space-y-1">
                      {studentsNotInGroup.length > 0 ? (
                        studentsNotInGroup.map((student) => (
                          <div
                            key={student.id}
                            className="flex items-center gap-2 p-1 rounded hover:bg-muted"
                          >
                            <Checkbox
                              id={`out-${student.id}`}
                              checked={false}
                              onCheckedChange={() =>
                                handleStudentToggleInGroup(student.id, false)
                              }
                            />
                            <Label
                              htmlFor={`out-${student.id}`}
                              className="cursor-pointer font-normal text-sm"
                            >
                              {student.name}
                            </Label>
                          </div>
                        ))
                      ) : (
                        <p className="p-4 text-center text-muted-foreground text-sm">
                          Todos los estudiantes ya están en este grupo.
                        </p>
                      )}
                    </div>
                  </ScrollArea>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground text-center p-4">
                  {isLoadingGroups
                    ? 'Cargando grupos...'
                    : 'Crea o selecciona un grupo para empezar.'}
                </p>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cerrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
