import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, X, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { DeleteConfirmationDialog } from "@/components/ui/delete-confirmation-dialog";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSmartTable } from "@/hooks/use-smart-table";
import { SmartTableHeader } from "@/components/ui/smart-table-header";
import { SortableTableHead } from "@/components/ui/sortable-table-head";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// ============================================
// 📦 TYPESCRIPT INTERFACES (API Models)
// ============================================

interface Client {
  id: string;
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string;
  cdIds: string[];
  warehouseIds: string[];
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
}

// ============================================
// DADOS MOCKADOS - EDITE AQUI CONFORME NECESSÁRIO
// ============================================
const MOCK_DISTRIBUTION_CENTERS = [
  { id: "cd-1", nome: "CD São Paulo", codigo: "SP01" },
  { id: "cd-2", nome: "CD Rio de Janeiro", codigo: "RJ01" }
];

const MOCK_WAREHOUSES = [
  { id: "wh-1", nome: "Armazém A", codigo: "WH-A-001", cdId: "cd-1" },
  { id: "wh-2", nome: "Armazém B", codigo: "WH-A-002", cdId: "cd-1" },
  { id: "wh-3", nome: "Armazém Central", codigo: "WH-B-001", cdId: "cd-2" }
];

const MOCK_CLIENTS = [
  {
    id: "client-1",
    cnpj: "12.345.678/0001-90",
    razaoSocial: "Empresa ABC Ltda",
    nomeFantasia: "ABC Store",
    cdIds: ["cd-1"],
    warehouseIds: ["wh-1", "wh-2"]
  },
  {
    id: "client-2",
    cnpj: "98.765.432/0001-10",
    razaoSocial: "Empresa XYZ S.A.",
    nomeFantasia: "XYZ Market",
    cdIds: ["cd-2"],
    warehouseIds: ["wh-3"]
  }
];
// ============================================

const Clients = () => {
  // TODO: MUDAR para GET /api/clients
  // Response: ApiResponse<Client[]>
  const [clients, setClients] = useState<Client[]>(MOCK_CLIENTS);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [loadingClientData, setLoadingClientData] = useState(false);
  const { toast } = useToast();

  const getCDNames = (cdIds: string[]) => {
    return cdIds.map(id => MOCK_DISTRIBUTION_CENTERS.find(cd => cd.id === id)?.nome).filter(Boolean);
  };

  const getWarehouseNames = (warehouseIds: string[]) => {
    return warehouseIds.map(id => MOCK_WAREHOUSES.find(wh => wh.id === id)?.nome).filter(Boolean);
  };

  const extendedClients = useMemo(
    () =>
      clients.map((client) => ({
        ...client,
        cdNames: getCDNames(client.cdIds).join(", "),
      })),
    [clients]
  );

  const {
    searchTerm,
    setSearchTerm,
    sortColumn,
    sortDirection,
    handleSort,
    filteredAndSortedData,
    isFiltered,
  } = useSmartTable({
    data: extendedClients,
    searchableFields: ["cnpj", "razaoSocial", "nomeFantasia", "cdNames"],
  });

  const [formData, setFormData] = useState({
    cnpj: "",
    razaoSocial: "",
    nomeFantasia: "",
    cdIds: [] as string[],
    warehouseIds: [] as string[]
  });

  const [cdSearchTerm, setCdSearchTerm] = useState("");
  const [warehouseSearchTerm, setWarehouseSearchTerm] = useState("");

  const availableWarehouses = useMemo(() => {
    return MOCK_WAREHOUSES.filter(wh => formData.cdIds.includes(wh.cdId));
  }, [formData.cdIds]);

  const filteredCDs = MOCK_DISTRIBUTION_CENTERS.filter(cd =>
    cd.nome.toLowerCase().includes(cdSearchTerm.toLowerCase()) ||
    cd.codigo.toLowerCase().includes(cdSearchTerm.toLowerCase())
  );

  const filteredWarehouses = availableWarehouses.filter(wh =>
    wh.nome.toLowerCase().includes(warehouseSearchTerm.toLowerCase()) ||
    wh.codigo.toLowerCase().includes(warehouseSearchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingClient) {
      // TODO: MUDAR para PUT /api/clients/:id
      // Request: Client
      // Response: ApiResponse<Client>
      setClients(clients.map(c => 
        c.id === editingClient.id ? { ...formData, id: c.id } : c
      ));
      toast({ title: "Sucesso", description: "Cliente atualizado com sucesso!" });
    } else {
      // TODO: MUDAR para POST /api/clients
      // Request: Client
      // Response: ApiResponse<Client>
      const newClient = { ...formData, id: `client-${Date.now()}` };
      setClients([...clients, newClient]);
      toast({ title: "Sucesso", description: "Cliente cadastrado com sucesso!" });
    }
    
    handleCloseDialog();
  };

  const handleEdit = async (client: Client) => {
    setIsDialogOpen(true);
    setLoadingClientData(true);
    setEditingClient(client);
    
    // ============================================
    // TODO: MUDAR para GET /api/clients/:id
    // Description: Busca dados completos do cliente
    // Response: ApiResponse<Client>
    // Example: { 
    //   success: true, 
    //   data: { id, cnpj, razaoSocial, ... }, 
    //   statusCode: 200 
    // }
    // ============================================
    
    // Simula delay de 1 segundo da API
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setFormData(client);
    
    setLoadingClientData(false);
  };

  const handleDelete = (client: Client) => {
    setClientToDelete(client);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (clientToDelete) {
      // TODO: MUDAR para DELETE /api/clients/:id
      // Response: ApiResponse<{ id: string }>
      setClients(clients.filter(c => c.id !== clientToDelete.id));
      toast({ title: "Sucesso", description: "Cliente excluído com sucesso!" });
      setClientToDelete(null);
    }
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingClient(null);
    setFormData({
      cnpj: "",
      razaoSocial: "",
      nomeFantasia: "",
      cdIds: [],
      warehouseIds: []
    });
    setCdSearchTerm("");
    setWarehouseSearchTerm("");
  };

  const toggleCD = (cdId: string) => {
    const newCdIds = formData.cdIds.includes(cdId)
      ? formData.cdIds.filter(id => id !== cdId)
      : [...formData.cdIds, cdId];
    
    const validWarehouseIds = formData.warehouseIds.filter(whId => {
      const wh = MOCK_WAREHOUSES.find(w => w.id === whId);
      return wh && newCdIds.includes(wh.cdId);
    });
    
    setFormData({ ...formData, cdIds: newCdIds, warehouseIds: validWarehouseIds });
  };

  const toggleWarehouse = (warehouseId: string) => {
    const newWarehouseIds = formData.warehouseIds.includes(warehouseId)
      ? formData.warehouseIds.filter(id => id !== warehouseId)
      : [...formData.warehouseIds, warehouseId];
    
    setFormData({ ...formData, warehouseIds: newWarehouseIds });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Clientes</h1>
          <p className="text-muted-foreground">Gerencie os clientes e suas permissões de acesso</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingClient(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Novo Cliente
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingClient ? "Editar" : "Novo"} Cliente</DialogTitle>
              <DialogDescription>
                Preencha os dados do cliente e selecione os CDs e armazéns permitidos
              </DialogDescription>
            </DialogHeader>
            
            {loadingClientData ? (
              <div className="flex flex-col items-center justify-center py-16 space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">
                  Carregando dados do cliente...
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="cnpj">CNPJ *</Label>
                  <Input
                    id="cnpj"
                    value={formData.cnpj}
                    onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
                    placeholder="00.000.000/0000-00"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="razaoSocial">Razão Social *</Label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Input
                          id="razaoSocial"
                          value={formData.razaoSocial}
                          onChange={(e) => setFormData({ ...formData, razaoSocial: e.target.value })}
                          readOnly
                          className="bg-muted/50 cursor-not-allowed"
                          required
                        />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Preenchido automaticamente via CNPJ</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nomeFantasia">Nome Fantasia *</Label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Input
                          id="nomeFantasia"
                          value={formData.nomeFantasia}
                          onChange={(e) => setFormData({ ...formData, nomeFantasia: e.target.value })}
                          readOnly
                          className="bg-muted/50 cursor-not-allowed"
                          required
                        />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Preenchido automaticamente via CNPJ</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                
                <div className="space-y-2">
                  <Label>Centros de Distribuição *</Label>
                  <Input
                    placeholder="Buscar CDs..."
                    value={cdSearchTerm}
                    onChange={(e) => setCdSearchTerm(e.target.value)}
                  />
                  <ScrollArea className="h-40 border rounded-md p-3 bg-background">
                    <div className="space-y-2">
                      {filteredCDs.map((cd) => (
                        <div
                          key={cd.id}
                          className="flex items-center space-x-2 p-2 rounded-md hover:bg-muted/50 transition-colors"
                        >
                          <Checkbox
                            id={`cd-${cd.id}`}
                            checked={formData.cdIds.includes(cd.id)}
                            onCheckedChange={() => toggleCD(cd.id)}
                            className="transition-all duration-200"
                          />
                          <Label htmlFor={`cd-${cd.id}`} className="cursor-pointer flex-1 text-sm">
                            {cd.codigo} - {cd.nome}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                  {formData.cdIds.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.cdIds.map(cdId => {
                        const cd = MOCK_DISTRIBUTION_CENTERS.find(c => c.id === cdId);
                        return cd ? (
                          <Badge key={cdId} variant="secondary">
                            {cd.nome}
                            <button
                              type="button"
                              onClick={() => toggleCD(cdId)}
                              className="ml-1"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        ) : null;
                      })}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Armazéns *</Label>
                  <Input
                    placeholder="Buscar armazéns..."
                    value={warehouseSearchTerm}
                    onChange={(e) => setWarehouseSearchTerm(e.target.value)}
                    disabled={formData.cdIds.length === 0}
                  />
                  <ScrollArea className="h-40 border rounded-md p-3 bg-background">
                    {formData.cdIds.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        Selecione um ou mais CDs primeiro
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {filteredWarehouses.map((wh) => (
                          <div
                            key={wh.id}
                            className="flex items-center space-x-2 p-2 rounded-md hover:bg-muted/50 transition-colors"
                          >
                            <Checkbox
                              id={`wh-${wh.id}`}
                              checked={formData.warehouseIds.includes(wh.id)}
                              onCheckedChange={() => toggleWarehouse(wh.id)}
                              className="transition-all duration-200"
                            />
                            <Label htmlFor={`wh-${wh.id}`} className="cursor-pointer flex-1 text-sm">
                              {wh.codigo} - {wh.nome}
                            </Label>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                  {formData.warehouseIds.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.warehouseIds.map(whId => {
                        const wh = MOCK_WAREHOUSES.find(w => w.id === whId);
                        return wh ? (
                          <Badge key={whId} variant="secondary">
                            {wh.nome}
                            <button
                              type="button"
                              onClick={() => toggleWarehouse(whId)}
                              className="ml-1"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        ) : null;
                      })}
                    </div>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Cancelar
                </Button>
                <Button type="submit">
                  {editingClient ? "Atualizar" : "Cadastrar"}
                </Button>
              </DialogFooter>
            </form>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Clientes Cadastrados</CardTitle>
          <CardDescription>Lista de todos os clientes</CardDescription>
        </CardHeader>
        <CardContent>
          <SmartTableHeader
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            placeholder="Buscar por CNPJ, razão social, nome fantasia ou CDs..."
            resultCount={isFiltered ? filteredAndSortedData.length : undefined}
            totalCount={isFiltered ? clients.length : undefined}
          />
          <Table>
            <TableHeader>
              <TableRow>
                <SortableTableHead
                  column="cnpj"
                  currentSortColumn={sortColumn}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                >
                  CNPJ
                </SortableTableHead>
                <SortableTableHead
                  column="razaoSocial"
                  currentSortColumn={sortColumn}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                >
                  Razão Social
                </SortableTableHead>
                <SortableTableHead
                  column="nomeFantasia"
                  currentSortColumn={sortColumn}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                >
                  Nome Fantasia
                </SortableTableHead>
                <TableHead>CDs Permitidos</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAndSortedData.map((client) => (
                <TableRow key={client.id}>
                  <TableCell className="font-medium">{client.cnpj}</TableCell>
                  <TableCell>{client.razaoSocial}</TableCell>
                  <TableCell>{client.nomeFantasia}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {getCDNames(client.cdIds).map((name, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {name}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(client)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(client)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Excluir Cliente"
        description="Esta ação não pode ser desfeita."
        itemName={clientToDelete?.nomeFantasia}
      />
    </div>
  );
};

export default Clients;
