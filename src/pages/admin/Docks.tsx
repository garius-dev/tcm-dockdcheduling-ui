import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { DeleteConfirmationDialog } from "@/components/ui/delete-confirmation-dialog";
import { SearchableSelect, SearchableSelectOption } from "@/components/ui/searchable-select";
import { useSmartTable } from "@/hooks/use-smart-table";
import { SmartTableHeader } from "@/components/ui/smart-table-header";
import { SortableTableHead } from "@/components/ui/sortable-table-head";

// ============================================
// 📦 TYPESCRIPT INTERFACES (API Models)
// ============================================

interface Dock {
  id: string;
  codigo: string;
  warehouseId: string;
  duracao: number;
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
const MOCK_WAREHOUSES = [
  { id: "wh-1", nome: "Armazém A", codigo: "WH-A-001" },
  { id: "wh-2", nome: "Armazém B", codigo: "WH-A-002" },
  { id: "wh-3", nome: "Armazém Central", codigo: "WH-B-001" }
];

const MOCK_DOCKS = [
  {
    id: "dock-1",
    codigo: "DOCK-01",
    warehouseId: "wh-1",
    duracao: 30
  },
  {
    id: "dock-2",
    codigo: "DOCK-02",
    warehouseId: "wh-1",
    duracao: 60
  },
  {
    id: "dock-3",
    codigo: "DOCK-01",
    warehouseId: "wh-2",
    duracao: 45
  }
];
// ============================================

const Docks = () => {
  // TODO: MUDAR para GET /api/docks
  // Response: ApiResponse<Dock[]>
  const [docks, setDocks] = useState<Dock[]>(MOCK_DOCKS);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDock, setEditingDock] = useState<Dock | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [dockToDelete, setDockToDelete] = useState<Dock | null>(null);
  const [loadingDockData, setLoadingDockData] = useState(false);
  const { toast } = useToast();

  const getWarehouseName = (warehouseId: string) => {
    return MOCK_WAREHOUSES.find(w => w.id === warehouseId)?.nome || "N/A";
  };

  const warehouseOptions: SearchableSelectOption[] = useMemo(
    () =>
      MOCK_WAREHOUSES.map((wh) => ({
        value: wh.id,
        label: `${wh.codigo} - ${wh.nome}`,
      })),
    []
  );

  const extendedDocks = useMemo(
    () =>
      docks.map((dock) => ({
        ...dock,
        warehouseName: getWarehouseName(dock.warehouseId),
      })),
    [docks]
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
    data: extendedDocks,
    searchableFields: ["codigo", "warehouseName", "duracao"],
  });

  const [formData, setFormData] = useState({
    codigo: "",
    warehouseId: "",
    duracao: 30
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingDock) {
      // TODO: MUDAR para PUT /api/docks/:id
      // Request: Dock
      // Response: ApiResponse<Dock>
      setDocks(docks.map(d => 
        d.id === editingDock.id ? { ...formData, id: d.id } : d
      ));
      toast({ title: "Sucesso", description: "Doca atualizada com sucesso!" });
    } else {
      // TODO: MUDAR para POST /api/docks
      // Request: Dock
      // Response: ApiResponse<Dock>
      const newDock = { ...formData, id: `dock-${Date.now()}` };
      setDocks([...docks, newDock]);
      toast({ title: "Sucesso", description: "Doca cadastrada com sucesso!" });
    }
    
    handleCloseDialog();
  };

  const handleEdit = async (dock: Dock) => {
    setIsDialogOpen(true);
    setLoadingDockData(true);
    setEditingDock(dock);
    
    // ============================================
    // TODO: MUDAR para GET /api/docks/:id
    // Description: Busca dados completos da doca
    // Response: ApiResponse<Dock>
    // Example: { 
    //   success: true, 
    //   data: { id, codigo, warehouseId, duracao }, 
    //   statusCode: 200 
    // }
    // ============================================
    
    // Simula delay de 1 segundo da API
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setFormData(dock);
    
    setLoadingDockData(false);
  };

  const handleDelete = (dock: Dock) => {
    setDockToDelete(dock);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (dockToDelete) {
      // TODO: MUDAR para DELETE /api/docks/:id
      // Response: ApiResponse<{ id: string }>
      setDocks(docks.filter(d => d.id !== dockToDelete.id));
      toast({ title: "Sucesso", description: "Doca excluída com sucesso!" });
      setDockToDelete(null);
    }
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingDock(null);
    setFormData({
      codigo: "",
      warehouseId: "",
      duracao: 30
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Docas</h1>
          <p className="text-muted-foreground">Gerencie as docas vinculadas aos armazéns</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingDock(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Nova Doca
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingDock ? "Editar" : "Nova"} Doca</DialogTitle>
              <DialogDescription>
                Preencha os dados da doca
              </DialogDescription>
            </DialogHeader>
            
            {loadingDockData ? (
              <div className="flex flex-col items-center justify-center py-16 space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">
                  Carregando dados da doca...
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="codigo">Código *</Label>
                  <Input
                    id="codigo"
                    value={formData.codigo}
                    onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="warehouse">Armazém *</Label>
                  <SearchableSelect
                    value={formData.warehouseId}
                    onValueChange={(value) => setFormData({ ...formData, warehouseId: value })}
                    options={warehouseOptions}
                    placeholder="Selecione um armazém"
                    searchPlaceholder="Buscar armazém..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duracao">Duração da Janela (minutos) *</Label>
                  <Input
                    id="duracao"
                    type="number"
                    min="5"
                    step="5"
                    value={formData.duracao}
                    onChange={(e) => setFormData({ ...formData, duracao: parseInt(e.target.value) || 5 })}
                    required
                  />
                  <p className="text-xs text-muted-foreground">Incrementos de 5 minutos</p>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Cancelar
                </Button>
                <Button type="submit">
                  {editingDock ? "Atualizar" : "Cadastrar"}
                </Button>
              </DialogFooter>
            </form>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Docas Cadastradas</CardTitle>
          <CardDescription>Lista de todas as docas</CardDescription>
        </CardHeader>
        <CardContent>
          <SmartTableHeader
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            placeholder="Buscar por código, armazém ou duração..."
            resultCount={isFiltered ? filteredAndSortedData.length : undefined}
            totalCount={isFiltered ? docks.length : undefined}
          />
          <Table>
            <TableHeader>
              <TableRow>
                <SortableTableHead
                  column="codigo"
                  currentSortColumn={sortColumn}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                >
                  Código
                </SortableTableHead>
                <SortableTableHead
                  column="warehouseName"
                  currentSortColumn={sortColumn}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                >
                  Armazém
                </SortableTableHead>
                <SortableTableHead
                  column="duracao"
                  currentSortColumn={sortColumn}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                >
                  Duração da Janela
                </SortableTableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAndSortedData.map((dock) => (
                <TableRow key={dock.id}>
                  <TableCell className="font-medium">{dock.codigo}</TableCell>
                  <TableCell>{getWarehouseName(dock.warehouseId)}</TableCell>
                  <TableCell>{dock.duracao} minutos</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(dock)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(dock)}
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
        title="Excluir Doca"
        description="Esta ação não pode ser desfeita."
        itemName={dockToDelete?.codigo}
      />
    </div>
  );
};

export default Docks;
