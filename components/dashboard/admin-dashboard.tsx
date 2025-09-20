'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { UserPlus, Edit, UserX } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  getFirestore,
  collection,
  query,
  onSnapshot,
  doc,
  deleteDoc,
  addDoc,
  updateDoc,
} from 'firebase/firestore';
import { getAuth, createUserWithEmailAndPassword, onAuthStateChanged, type User } from 'firebase/auth';
import { firebaseApp } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { CreateUserDialog } from './create-user-dialog';
import { EditUserDialog } from './edit-user-dialog';
import { Alert, AlertTitle, AlertDescription } from '../ui/alert';
import { Terminal } from 'lucide-react';

type UserRequest = {
  id: string;
  fullName: string;
  email: string;
  password?: string; // Password should be handled securely, ideally via a Cloud Function
};

export type ApprovedUser = {
  id: string;
  name: string;
  email: string;
  status: 'Activo' | 'Inactivo';
};

export function AdminDashboard() {
  const [pendingRequests, setPendingRequests] = useState<UserRequest[]>([]);
  const [approvedUsers, setApprovedUsers] = useState<ApprovedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isCreateUserOpen, setIsCreateUserOpen] = useState(false);
  const [isEditUserOpen, setIsEditUserOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<ApprovedUser | null>(null);

  const { toast } = useToast();

  useEffect(() => {
    const auth = getAuth(firebaseApp);
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser); // Can be null
        setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Effect for pending users
  useEffect(() => {
    if (!user) return; // Wait for auth state to be confirmed
    const db = getFirestore(firebaseApp);
    const q = collection(db, 'pendingUsers');

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const requests = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          fullName: doc.data().fullName,
          email: doc.data().email,
          password: doc.data().password, // Temporarily retrieving for client-side creation
        }));
        setPendingRequests(requests);
      },
      (error) => {
        console.error('Error fetching pending requests:', error);
        toast({
          title: 'Error de Carga',
          description: 'No se pudieron cargar las solicitudes pendientes.',
          variant: 'destructive',
        });
      }
    );

    return () => unsubscribe();
  }, [user, toast]);

  // Effect for approved users
  useEffect(() => {
    if (!user) return; // Wait for auth state to be confirmed
    const db = getFirestore(firebaseApp);
    const q = collection(db, 'approvedUsers');

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const users = querySnapshot.docs.map(
          (doc) =>
            ({
              id: doc.id,
              name: doc.data().name,
              email: doc.data().email,
              status: doc.data().status,
            } as ApprovedUser)
        );
        setApprovedUsers(users);
      },
      (error) => {
        console.error('Error fetching approved users:', error);
        toast({
          title: 'Error de Carga',
          description: 'No se pudieron cargar los usuarios del sistema.',
          variant: 'destructive',
        });
      }
    );

    return () => unsubscribe();
  }, [user, toast]);

  const handleApprove = async (request: UserRequest) => {
    // IMPORTANT: In a production app, this logic should be in a secure Cloud Function.
    // Creating users from the client-side is not recommended. This is a temporary solution.
    if (!request.password) {
      toast({
        title: 'Error',
        description:
          'La solicitud no contiene una contraseña para crear el usuario.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const auth = getAuth(firebaseApp);
      const db = getFirestore(firebaseApp);

      // 1. Create the user in Firebase Authentication
      await createUserWithEmailAndPassword(auth, request.email, request.password);

      // 2. Add the user to the 'approvedUsers' collection in Firestore
      await addDoc(collection(db, 'approvedUsers'), {
        name: request.fullName,
        email: request.email,
        status: 'Activo',
      });

      // 3. Delete the request from 'pendingUsers'
      await deleteDoc(doc(db, 'pendingUsers', request.id));

      toast({
        title: 'Usuario Aprobado',
        description: `${request.fullName} ahora tiene acceso al sistema.`,
      });
    } catch (error: any) {
      console.error('Error approving user:', error);
      let errorMessage = 'No se pudo aprobar la solicitud.';
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'Este correo electrónico ya está registrado en el sistema.';
      }
      toast({
        title: 'Error al Aprobar',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const handleReject = async (requestId: string) => {
    try {
      const db = getFirestore(firebaseApp);
      await deleteDoc(doc(db, 'pendingUsers', requestId));
      toast({
        title: 'Solicitud Rechazada',
        description: 'La solicitud de acceso ha sido rechazada y eliminada.',
      });
    } catch (error) {
      console.error('Error rejecting request:', error);
      toast({
        title: 'Error',
        description: 'No se pudo rechazar la solicitud.',
        variant: 'destructive',
      });
    }
  };

  const handleDeactivate = async (userToDeactivate: ApprovedUser) => {
    if (userToDeactivate.status === 'Inactivo') {
      toast({
        title: 'Usuario ya inactivo',
        description: 'Este usuario ya se encuentra en estado inactivo.',
      });
      return;
    }
  
    try {
      const db = getFirestore(firebaseApp);
      const userDocRef = doc(db, 'approvedUsers', userToDeactivate.id);
      await updateDoc(userDocRef, {
        status: 'Inactivo',
      });
      toast({
        title: 'Usuario Desactivado',
        description: `${userToDeactivate.name} ha sido desactivado y no podrá iniciar sesión.`,
        variant: 'destructive',
      });
    } catch (error) {
      console.error('Error deactivating user:', error);
      toast({
        title: 'Error',
        description: 'No se pudo desactivar el usuario.',
        variant: 'destructive',
      });
    }
  };

  const handleEditClick = (user: ApprovedUser) => {
    setSelectedUser(user);
    setIsEditUserOpen(true);
  };
  
  const handleUpdateUser = async (updatedUser: ApprovedUser) => {
    if (!updatedUser) return;
    try {
      const db = getFirestore(firebaseApp);
      const userDocRef = doc(db, 'approvedUsers', updatedUser.id);
      await updateDoc(userDocRef, {
        name: updatedUser.name,
        status: updatedUser.status,
      });
      toast({
        title: 'Usuario Actualizado',
        description: 'La información del usuario ha sido actualizada.',
      });
      setIsEditUserOpen(false);
    } catch (error) {
       console.error('Error updating user:', error);
       toast({
        title: 'Error al Actualizar',
        description: 'No se pudo actualizar la información del usuario.',
        variant: 'destructive',
      });
    }
  };

  return (
    <>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight font-headline">
            Administrador de Usuarios
          </h1>
          <Button onClick={() => setIsCreateUserOpen(true)}>
            <UserPlus className="mr-2" />
            Crear Usuario Manualmente
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Solicitudes Pendientes</CardTitle>
            <CardDescription>
              Nuevos docentes que han solicitado acceso al sistema.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="text-center text-muted-foreground h-24"
                    >
                      Cargando solicitudes...
                    </TableCell>
                  </TableRow>
                ) : pendingRequests.length > 0 ? (
                  pendingRequests.map((req) => (
                    <TableRow key={req.id}>
                      <TableCell className="font-medium">
                        {req.fullName}
                      </TableCell>
                      <TableCell>{req.email}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          className="mr-2"
                          onClick={() => handleApprove(req)}
                        >
                          Aprobar
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleReject(req.id)}
                        >
                          Rechazar
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="text-center text-muted-foreground h-24"
                    >
                      No hay solicitudes pendientes.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Usuarios del Sistema</CardTitle>
            <CardDescription>
              Lista de todos los docentes activos e inactivos.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <Alert variant="destructive" className="mb-4">
                <Terminal className="h-4 w-4" />
                <AlertTitle>Aviso de Seguridad</AlertTitle>
                <AlertDescription>
                    La desactivación de un usuario aquí solo previene el inicio de sesión en esta aplicación. Para eliminar permanentemente a un usuario, debes hacerlo desde la Consola de Firebase.
                </AlertDescription>
            </Alert>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {approvedUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge variant={user.status === 'Activo' ? 'default' : 'secondary'}>{user.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button size="sm" variant="outline" onClick={() => handleEditClick(user)}>
                        <Edit className="mr-2" />
                        Editar
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeactivate(user)}
                        disabled={user.status === 'Inactivo'}
                      >
                        <UserX className="mr-2" />
                        Desactivar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {approvedUsers.length === 0 && !isLoading && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center text-muted-foreground h-24"
                    >
                      No hay usuarios aprobados en el sistema.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      <CreateUserDialog
        isOpen={isCreateUserOpen}
        setIsOpen={setIsCreateUserOpen}
      />
       {selectedUser && (
        <EditUserDialog
          isOpen={isEditUserOpen}
          setIsOpen={setIsEditUserOpen}
          user={selectedUser}
          onUpdate={handleUpdateUser}
        />
      )}
    </>
  );
}
