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

interface Warehouse {
  id: string;
  nome: string;
  codigo: string;
  cdId: string;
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
  {
    id: "wh-1",
    nome: "Armazém A",
    codigo: "WH-A-001",
    cdId: "cd-1"
  },
  {
    id: "wh-2",
    nome: "Armazém B",
    codigo: "WH-A-002",
    cdId: "cd-1"
  },
  {
    id: "wh-3",
    nome: "Armazém Central",
    codigo: "WH-B-001",
    cdId: "cd-2"
  }
];
// ============================================

const Warehouses = () => {
  // TODO: MUDAR para GET /api/warehouses
  // Response: ApiResponse<Warehouse[]>
  const [warehouses, setWarehouses] = useState<Warehouse[]>(MOCK_WAREHOUSES);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<Warehouse | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [warehouseToDelete, setWarehouseToDelete] = useState<Warehouse | null>(null);
  const [loadingWarehouseData, setLoadingWarehouseData] = useState(false);
  const { toast } = useToast();

  const getCenterName = (cdId: string) => {
    return MOCK_DISTRIBUTION_CENTERS.find(c => c.id === cdId)?.nome || "N/A";
  };

  const cdOptions: SearchableSelectOption[] = useMemo(
    () =>
      MOCK_DISTRIBUTION_CENTERS.map((cd) => ({
        value: cd.id,
        label: `${cd.codigo} - ${cd.nome}`,
      })),
    []
  );

  const extendedWarehouses = useMemo(
    () =>
      warehouses.map((wh) => ({
        ...wh,
        cdName: getCenterName(wh.cdId),
      })),
    [warehouses]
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
    data: extendedWarehouses,
    searchableFields: ["codigo", "nome", "cdName"],
  });

  const [formData, setFormData] = useState({
    nome: "",
    codigo: "",
    cdId: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingWarehouse) {
      // TODO: MUDAR para PUT /api/warehouses/:id
      // Request: Warehouse
      // Response: ApiResponse<Warehouse>
      setWarehouses(warehouses.map(w => 
        w.id === editingWarehouse.id ? { ...formData, id: w.id } : w
      ));
      toast({ title: "Sucesso", description: "Armazém atualizado com sucesso!" });
    } else {
      // TODO: MUDAR para POST /api/warehouses
      // Request: Warehouse
      // Response: ApiResponse<Warehouse>
      const newWarehouse = { ...formData, id: `wh-${Date.now()}` };
      setWarehouses([...warehouses, newWarehouse]);
      toast({ title: "Sucesso", description: "Armazém cadastrado com sucesso!" });
    }
    
    handleCloseDialog();
  };

  const handleEdit = async (warehouse: Warehouse) => {
    setIsDialogOpen(true);
    setLoadingWarehouseData(true);
    setEditingWarehouse(warehouse);
    
    // ============================================
    // TODO: MUDAR para GET /api/warehouses/:id
    // Description: Busca dados completos do armazém
    // Response: ApiResponse<Warehouse>
    // Example: { 
    //   success: true, 
    //   data: { id, nome, codigo, cdId }, 
    //   statusCode: 200 
    // }
    // ============================================
    
    // Simula delay de 1 segundo da API
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setFormData(warehouse);
    
    setLoadingWarehouseData(false);
  };

  const handleDelete = (warehouse: Warehouse) => {
    setWarehouseToDelete(warehouse);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (warehouseToDelete) {
      // TODO: MUDAR para DELETE /api/warehouses/:id
      // Response: ApiResponse<{ id: string }>
      setWarehouses(warehouses.filter(w => w.id !== warehouseToDelete.id));
      toast({ title: "Sucesso", description: "Armazém excluído com sucesso!" });
      setWarehouseToDelete(null);
    }
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingWarehouse(null);
    setFormData({
      nome: "",
      codigo: "",
      cdId: ""
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Armazéns</h1>
          <p className="text-muted-foreground">Gerencie os armazéns vinculados aos centros de distribuição</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingWarehouse(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Novo Armazém
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingWarehouse ? "Editar" : "Novo"} Armazém</DialogTitle>
              <DialogDescription>
                Preencha os dados do armazém
              </DialogDescription>
            </DialogHeader>
            
            {loadingWarehouseData ? (
              <div className="flex flex-col items-center justify-center py-16 space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">
                  Carregando dados do armazém...
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="nome">Nome *</Label>
                  <Input
                    id="nome"
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    required
                  />
                </div>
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
                  <Label htmlFor="cd">Centro de Distribuição *</Label>
                  <SearchableSelect
                    value={formData.cdId}
                    onValueChange={(value) => setFormData({ ...formData, cdId: value })}
                    options={cdOptions}
                    placeholder="Selecione um CD"
                    searchPlaceholder="Buscar CD..."
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Cancelar
                </Button>
                <Button type="submit">
                  {editingWarehouse ? "Atualizar" : "Cadastrar"}
                </Button>
              </DialogFooter>
            </form>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Armazéns Cadastrados</CardTitle>
          <CardDescription>Lista de todos os armazéns</CardDescription>
        </CardHeader>
        <CardContent>
          <SmartTableHeader
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            placeholder="Buscar por código, nome ou CD..."
            resultCount={isFiltered ? filteredAndSortedData.length : undefined}
            totalCount={isFiltered ? warehouses.length : undefined}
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
                  column="nome"
                  currentSortColumn={sortColumn}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                >
                  Nome
                </SortableTableHead>
                <SortableTableHead
                  column="cdName"
                  currentSortColumn={sortColumn}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                >
                  Centro de Distribuição
                </SortableTableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAndSortedData.map((warehouse) => (
                <TableRow key={warehouse.id}>
                  <TableCell className="font-medium">{warehouse.codigo}</TableCell>
                  <TableCell>{warehouse.nome}</TableCell>
                  <TableCell>{getCenterName(warehouse.cdId)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(warehouse)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(warehouse)}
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
        title="Excluir Armazém"
        description="Esta ação não pode ser desfeita. Todas as docas vinculadas também serão afetadas."
        itemName={warehouseToDelete?.nome}
      />
    </div>
  );
};

export default Warehouses;
