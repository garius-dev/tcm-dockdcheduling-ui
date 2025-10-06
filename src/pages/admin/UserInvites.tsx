import { useState } from "react";
import { Plus, UserPlus, Mail, Trash2, Edit, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SearchableSelect, SearchableSelectOption } from "@/components/ui/searchable-select";
import { SmartTableHeader } from "@/components/ui/smart-table-header";
import { SortableTableHead } from "@/components/ui/sortable-table-head";
import { DeleteConfirmationDialog } from "@/components/ui/delete-confirmation-dialog";
import { useSmartTable } from "@/hooks/use-smart-table";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

// ============================================
// TYPE DEFINITIONS (API Models)
// ============================================

interface UserInvite {
  id: string;
  nome: string;
  email: string;
  perfil: 'user' | 'admin';
  status: 'pendente' | 'aceito' | 'expirado';
  dataEnvio: string; // ISO date
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
}

// ============================================
// MOCK DATA
// TODO: MUDAR para GET /api/user-invites
// Response: ApiResponse<UserInvite[]>
// ============================================

const MOCK_USER_INVITES: UserInvite[] = [
  // Pendentes
  {
    id: "invite-1",
    nome: "João Silva",
    email: "joao.silva@example.com",
    perfil: "user",
    status: "pendente",
    dataEnvio: "2025-10-01T10:00:00Z"
  },
  {
    id: "invite-2",
    nome: "Ana Costa",
    email: "ana.costa@example.com",
    perfil: "admin",
    status: "pendente",
    dataEnvio: "2025-10-03T16:45:00Z"
  },
  {
    id: "invite-3",
    nome: "Roberto Lima",
    email: "roberto.lima@example.com",
    perfil: "user",
    status: "pendente",
    dataEnvio: "2025-10-04T09:15:00Z"
  },
  // Expirados
  {
    id: "invite-4",
    nome: "Pedro Santos",
    email: "pedro.santos@example.com",
    perfil: "user",
    status: "expirado",
    dataEnvio: "2025-09-15T08:20:00Z"
  },
  {
    id: "invite-5",
    nome: "Fernanda Alves",
    email: "fernanda.alves@example.com",
    perfil: "admin",
    status: "expirado",
    dataEnvio: "2025-09-10T14:30:00Z"
  },
  // Aceitos
  {
    id: "invite-6",
    nome: "Maria Admin",
    email: "maria.admin@example.com",
    perfil: "admin",
    status: "aceito",
    dataEnvio: "2025-09-28T14:30:00Z"
  },
  {
    id: "invite-7",
    nome: "Carlos Oliveira",
    email: "carlos.oliveira@example.com",
    perfil: "user",
    status: "aceito",
    dataEnvio: "2025-09-20T11:30:00Z"
  },
  {
    id: "invite-8",
    nome: "Juliana Santos",
    email: "juliana.santos@example.com",
    perfil: "user",
    status: "aceito",
    dataEnvio: "2025-09-18T16:20:00Z"
  },
  {
    id: "invite-9",
    nome: "Ricardo Mendes",
    email: "ricardo.mendes@example.com",
    perfil: "admin",
    status: "aceito",
    dataEnvio: "2025-09-12T10:45:00Z"
  }
];

// ============================================
// SELECT OPTIONS
// ============================================

const PERFIL_OPTIONS: SearchableSelectOption[] = [
  { value: "user", label: "User" },
  { value: "admin", label: "Admin" }
];

// ============================================
// HELPER FUNCTIONS
// ============================================

const getPerfilBadgeVariant = (perfil: string) => {
  switch (perfil) {
    case "admin":
      return "destructive";
    case "user":
      return "default";
    default:
      return "secondary";
  }
};

const getStatusBadgeVariant = (status: string) => {
  switch (status) {
    case "aceito":
      return "default";
    case "pendente":
      return "secondary";
    case "expirado":
      return "outline";
    default:
      return "secondary";
  }
};

const formatDate = (isoDate: string) => {
  try {
    return format(new Date(isoDate), "dd/MM/yyyy", { locale: ptBR });
  } catch {
    return isoDate;
  }
};

// ============================================
// MAIN COMPONENT
// ============================================

const UserInvites = () => {
  const { toast } = useToast();
  const [invites, setInvites] = useState<UserInvite[]>(MOCK_USER_INVITES);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingInvite, setEditingInvite] = useState<UserInvite | null>(null);
  const [deletingInviteId, setDeletingInviteId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    perfil: "" as 'user' | 'admin' | ""
  });

  // Separate invites by status
  const pendingInvites = invites.filter(i => 
    i.status === 'pendente' || i.status === 'expirado'
  );
  const acceptedUsers = invites.filter(i => 
    i.status === 'aceito'
  );

  // Search and sort for pending invites
  const {
    searchTerm: searchTermPending,
    setSearchTerm: setSearchTermPending,
    sortColumn: sortColumnPending,
    sortDirection: sortDirectionPending,
    handleSort: handleSortPending,
    filteredAndSortedData: filteredPendingInvites
  } = useSmartTable({
    data: pendingInvites,
    searchableFields: ["nome", "email", "perfil", "status"]
  });

  // Search and sort for accepted users
  const {
    searchTerm: searchTermAccepted,
    setSearchTerm: setSearchTermAccepted,
    sortColumn: sortColumnAccepted,
    sortDirection: sortDirectionAccepted,
    handleSort: handleSortAccepted,
    filteredAndSortedData: filteredAcceptedUsers
  } = useSmartTable({
    data: acceptedUsers,
    searchableFields: ["nome", "email", "perfil"]
  });

  // ============================================
  // HANDLERS
  // ============================================

  const handleOpenDialog = () => {
    setEditingInvite(null);
    setFormData({ nome: "", email: "", perfil: "" });
    setIsDialogOpen(true);
  };

  const handleEdit = (invite: UserInvite) => {
    // TODO: MUDAR para GET /api/user-invites/:id
    // Response: ApiResponse<UserInvite>
    setEditingInvite(invite);
    setFormData({
      nome: invite.nome,
      email: invite.email,
      perfil: invite.perfil
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (inviteId: string) => {
    setDeletingInviteId(inviteId);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!deletingInviteId) return;

    // TODO: MUDAR para DELETE /api/user-invites/:id
    // Response: ApiResponse<{ id: string }>
    setInvites(invites.filter(i => i.id !== deletingInviteId));

    toast({
      title: "Convite excluído",
      description: "O convite foi removido com sucesso.",
    });

    setIsDeleteDialogOpen(false);
    setDeletingInviteId(null);
  };

  const handleResend = (inviteId: string) => {
    // TODO: MUDAR para POST /api/user-invites/:id/resend
    // Response: ApiResponse<UserInvite>
    const updatedInvites = invites.map(invite => 
      invite.id === inviteId 
        ? { ...invite, status: 'pendente' as const, dataEnvio: new Date().toISOString() }
        : invite
    );
    setInvites(updatedInvites);

    toast({
      title: "Convite reenviado",
      description: "O convite foi enviado novamente com sucesso.",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nome.trim() || !formData.email.trim() || !formData.perfil) {
      toast({
        title: "Erro",
        description: "Por favor, preencha todos os campos.",
        variant: "destructive"
      });
      return;
    }

    // Validação de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast({
        title: "Erro",
        description: "Por favor, insira um email válido.",
        variant: "destructive"
      });
      return;
    }

    if (editingInvite) {
      // TODO: MUDAR para PUT /api/user-invites/:id
      // Request: UserInvite
      // Response: ApiResponse<UserInvite>
      const updatedInvites = invites.map(invite =>
        invite.id === editingInvite.id
          ? { ...invite, nome: formData.nome, email: formData.email, perfil: formData.perfil as 'user' | 'admin' }
          : invite
      );
      setInvites(updatedInvites);

      toast({
        title: "Convite atualizado",
        description: "As informações do convite foram atualizadas com sucesso.",
      });
    } else {
      // TODO: MUDAR para POST /api/user-invites
      // Request: UserInvite
      // Response: ApiResponse<UserInvite>
      const newInvite: UserInvite = {
        id: `invite-${Date.now()}`,
        nome: formData.nome,
        email: formData.email,
        perfil: formData.perfil as 'user' | 'admin',
        status: "pendente",
        dataEnvio: new Date().toISOString()
      };
      setInvites([...invites, newInvite]);

      toast({
        title: "Convite enviado",
        description: `Convite enviado para ${formData.email} com sucesso.`,
      });
    }

    setIsDialogOpen(false);
    setFormData({ nome: "", email: "", perfil: "" });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Convite de Usuários</h1>
          <p className="text-muted-foreground">
            Gerencie os convites para novos usuários da plataforma
          </p>
        </div>
        <Button onClick={handleOpenDialog}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Convite
        </Button>
      </div>

      {/* Tabs with Tables */}
      <Tabs defaultValue="aceitos" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="aceitos">
            Usuários Aceitos ({acceptedUsers.length})
          </TabsTrigger>
          <TabsTrigger value="pendentes">
            Convites Pendentes ({pendingInvites.length})
          </TabsTrigger>
        </TabsList>

        {/* Pending Invites Tab */}
        <TabsContent value="pendentes">
          <div className="rounded-md border">
            <div className="p-4">
              <SmartTableHeader
                searchTerm={searchTermPending}
                onSearchChange={setSearchTermPending}
                placeholder="Buscar por nome, email, perfil ou status..."
                resultCount={filteredPendingInvites.length}
                totalCount={pendingInvites.length}
              />
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <SortableTableHead
                    column="nome"
                    currentSortColumn={sortColumnPending}
                    sortDirection={sortDirectionPending}
                    onSort={handleSortPending}
                  >
                    Nome
                  </SortableTableHead>
                  <SortableTableHead
                    column="email"
                    currentSortColumn={sortColumnPending}
                    sortDirection={sortDirectionPending}
                    onSort={handleSortPending}
                  >
                    Email
                  </SortableTableHead>
                  <SortableTableHead
                    column="perfil"
                    currentSortColumn={sortColumnPending}
                    sortDirection={sortDirectionPending}
                    onSort={handleSortPending}
                  >
                    Perfil
                  </SortableTableHead>
                  <SortableTableHead
                    column="status"
                    currentSortColumn={sortColumnPending}
                    sortDirection={sortDirectionPending}
                    onSort={handleSortPending}
                  >
                    Status
                  </SortableTableHead>
                  <SortableTableHead
                    column="dataEnvio"
                    currentSortColumn={sortColumnPending}
                    sortDirection={sortDirectionPending}
                    onSort={handleSortPending}
                  >
                    Data de Envio
                  </SortableTableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPendingInvites.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      <div className="flex flex-col items-center justify-center text-muted-foreground">
                        <UserPlus className="h-8 w-8 mb-2" />
                        <p>Nenhum convite pendente encontrado</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPendingInvites.map((invite: UserInvite) => (
                    <TableRow key={invite.id}>
                      <TableCell className="font-medium">{invite.nome}</TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Mail className="mr-2 h-4 w-4 text-muted-foreground" />
                          {invite.email}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getPerfilBadgeVariant(invite.perfil)}>
                          {invite.perfil === 'admin' ? 'Admin' : 'User'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(invite.status)}>
                          {invite.status.charAt(0).toUpperCase() + invite.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(invite.dataEnvio)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleResend(invite.id)}
                            title="Reenviar convite"
                          >
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(invite)}
                            title="Editar convite"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(invite.id)}
                            title="Excluir convite"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Accepted Users Tab */}
        <TabsContent value="aceitos">
          <div className="rounded-md border">
            <div className="p-4">
              <SmartTableHeader
                searchTerm={searchTermAccepted}
                onSearchChange={setSearchTermAccepted}
                placeholder="Buscar por nome, email ou perfil..."
                resultCount={filteredAcceptedUsers.length}
                totalCount={acceptedUsers.length}
              />
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <SortableTableHead
                    column="nome"
                    currentSortColumn={sortColumnAccepted}
                    sortDirection={sortDirectionAccepted}
                    onSort={handleSortAccepted}
                  >
                    Nome
                  </SortableTableHead>
                  <SortableTableHead
                    column="email"
                    currentSortColumn={sortColumnAccepted}
                    sortDirection={sortDirectionAccepted}
                    onSort={handleSortAccepted}
                  >
                    Email
                  </SortableTableHead>
                  <SortableTableHead
                    column="perfil"
                    currentSortColumn={sortColumnAccepted}
                    sortDirection={sortDirectionAccepted}
                    onSort={handleSortAccepted}
                  >
                    Perfil
                  </SortableTableHead>
                  <SortableTableHead
                    column="dataEnvio"
                    currentSortColumn={sortColumnAccepted}
                    sortDirection={sortDirectionAccepted}
                    onSort={handleSortAccepted}
                  >
                    Data de Aceitação
                  </SortableTableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAcceptedUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      <div className="flex flex-col items-center justify-center text-muted-foreground">
                        <UserPlus className="h-8 w-8 mb-2" />
                        <p>Nenhum usuário aceito encontrado</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAcceptedUsers.map((user: UserInvite) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.nome}</TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Mail className="mr-2 h-4 w-4 text-muted-foreground" />
                          {user.email}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getPerfilBadgeVariant(user.perfil)}>
                          {user.perfil === 'admin' ? 'Admin' : 'User'}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(user.dataEnvio)}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(user.id)}
                          title="Remover acesso do usuário"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingInvite ? "Editar Convite" : "Novo Convite"}
            </DialogTitle>
            <DialogDescription>
              {editingInvite 
                ? "Atualize as informações do convite"
                : "Preencha os dados para enviar um novo convite de acesso à plataforma"
              }
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome *</Label>
                <Input
                  id="nome"
                  placeholder="Digite o nome completo"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="email@exemplo.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={!!editingInvite}
                  className={editingInvite ? "opacity-60 cursor-not-allowed" : ""}
                  required
                />
                {editingInvite && (
                  <p className="text-sm text-muted-foreground">
                    O email não pode ser alterado. Para mudar, exclua o convite e crie um novo.
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="perfil">Perfil *</Label>
                <SearchableSelect
                  value={formData.perfil}
                  onValueChange={(value) => setFormData({ ...formData, perfil: value as 'user' | 'admin' })}
                  options={PERFIL_OPTIONS}
                  placeholder="Selecione o perfil"
                  searchPlaceholder="Buscar perfil..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">
                {editingInvite ? "Atualizar" : "Enviar Convite"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Excluir convite"
        description="Tem certeza que deseja excluir este convite? Esta ação não pode ser desfeita."
      />
    </div>
  );
};

export default UserInvites;
