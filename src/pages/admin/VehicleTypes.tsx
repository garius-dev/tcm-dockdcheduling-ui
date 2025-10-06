import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Loader2, Truck, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { DeleteConfirmationDialog } from "@/components/ui/delete-confirmation-dialog";
import { useSmartTable } from "@/hooks/use-smart-table";
import { SmartTableHeader } from "@/components/ui/smart-table-header";
import { SortableTableHead } from "@/components/ui/sortable-table-head";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// ============================================
// 📋 INTERFACES
// ============================================

interface VehicleType {
  id: string;
  nome: string;
  descricao: string;
  imagemUrl: string | null;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
}

// ============================================
// 📊 MOCK DATA
// ============================================

const MOCK_VEHICLE_TYPES: VehicleType[] = [
  {
    id: "vt-1",
    nome: "Caminhão Carreta",
    descricao: "Caminhão articulado com capacidade de 30 toneladas",
    imagemUrl: "/placeholder.svg"
  },
  {
    id: "vt-2",
    nome: "Caminhão Toco",
    descricao: "Caminhão 2 eixos com capacidade de 6 toneladas",
    imagemUrl: null
  },
  {
    id: "vt-3",
    nome: "Van",
    descricao: "Veículo de carga leve para entregas urbanas",
    imagemUrl: "/placeholder.svg"
  },
  {
    id: "vt-4",
    nome: "Bitrem",
    descricao: "Caminhão com dois reboques, alta capacidade",
    imagemUrl: null
  },
  {
    id: "vt-5",
    nome: "Caminhão Truck",
    descricao: "Caminhão 3 eixos com capacidade de 14 toneladas",
    imagemUrl: null
  },
  {
    id: "vt-6",
    nome: "Caminhão Baú",
    descricao: "Caminhão fechado para transporte de cargas protegidas",
    imagemUrl: "/placeholder.svg"
  }
];

// ============================================
// 📡 API ENDPOINTS - TODO: Implementar
// ============================================

// GET /api/vehicle-types
// Description: Lista todos os tipos de veículos
// Response: ApiResponse<VehicleType[]>
// Example: { 
//   success: true, 
//   data: [{ id, nome, descricao, imagemUrl }], 
//   statusCode: 200 
// }

// GET /api/vehicle-types/:id
// Description: Busca tipo de veículo completo por ID
// Response: ApiResponse<VehicleType>
// Example: { 
//   success: true, 
//   data: { id, nome, descricao, imagemUrl }, 
//   statusCode: 200 
// }

// POST /api/vehicle-types
// Description: Cria novo tipo de veículo
// Request: Omit<VehicleType, 'id'>
// Response: ApiResponse<VehicleType>
// Note: Imagem pode vir como base64 ou FormData

// PUT /api/vehicle-types/:id
// Description: Atualiza tipo de veículo existente
// Request: VehicleType
// Response: ApiResponse<VehicleType>

// DELETE /api/vehicle-types/:id
// Description: Exclui tipo de veículo
// Response: ApiResponse<{ id: string }>

// ============================================
// 🎨 COMPONENTE PRINCIPAL
// ============================================

export default function VehicleTypes() {
  const { toast } = useToast();
  
  // Estados
  const [vehicleTypes, setVehicleTypes] = useState<VehicleType[]>(MOCK_VEHICLE_TYPES);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVehicleType, setEditingVehicleType] = useState<VehicleType | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [vehicleTypeToDelete, setVehicleTypeToDelete] = useState<VehicleType | null>(null);
  const [loadingVehicleTypeData, setLoadingVehicleTypeData] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    nome: "",
    descricao: "",
    imagemUrl: null as string | null
  });

  // SmartTable hook
  const {
    searchTerm,
    setSearchTerm,
    sortColumn,
    sortDirection,
    handleSort,
    filteredAndSortedData,
  } = useSmartTable<VehicleType>({
    data: vehicleTypes,
    searchableFields: ["nome", "descricao"],
  });

  // ============================================
  // 🖼️ FUNÇÕES DE UPLOAD DE IMAGEM
  // ============================================

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Validação de tipo
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast({
        title: "Erro",
        description: "Formato inválido. Use JPG, PNG ou WEBP.",
        variant: "destructive"
      });
      return;
    }
    
    // Validação de tamanho (500KB)
    if (file.size > 500 * 1024) {
      toast({
        title: "Erro",
        description: "Imagem deve ter no máximo 500KB.",
        variant: "destructive"
      });
      return;
    }
    
    // Converter para base64
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setImagePreview(base64);
      setFormData({ ...formData, imagemUrl: base64 });
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    setFormData({ ...formData, imagemUrl: null });
  };

  // ============================================
  // 📝 FUNÇÕES DE CRUD
  // ============================================

  const openCreateDialog = () => {
    setEditingVehicleType(null);
    setFormData({ nome: "", descricao: "", imagemUrl: null });
    setImagePreview(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (vehicleType: VehicleType) => {
    setLoadingVehicleTypeData(true);
    setIsDialogOpen(true);

    // TODO: Substituir por chamada GET /api/vehicle-types/:id
    setTimeout(() => {
      setEditingVehicleType(vehicleType);
      setFormData({
        nome: vehicleType.nome,
        descricao: vehicleType.descricao,
        imagemUrl: vehicleType.imagemUrl
      });
      setImagePreview(vehicleType.imagemUrl);
      setLoadingVehicleTypeData(false);
    }, 1000);
  };

  const handleSave = () => {
    // Validação
    if (!formData.nome.trim()) {
      toast({
        title: "Erro",
        description: "O nome é obrigatório.",
        variant: "destructive"
      });
      return;
    }

    if (editingVehicleType) {
      // TODO: Substituir por chamada PUT /api/vehicle-types/:id
      const updatedVehicleTypes = vehicleTypes.map(vt =>
        vt.id === editingVehicleType.id
          ? { ...vt, ...formData }
          : vt
      );
      setVehicleTypes(updatedVehicleTypes);
      
      toast({
        title: "Sucesso",
        description: "Tipo de veículo atualizado com sucesso."
      });
    } else {
      // TODO: Substituir por chamada POST /api/vehicle-types
      const newVehicleType: VehicleType = {
        id: `vt-${Date.now()}`,
        ...formData
      };
      setVehicleTypes([...vehicleTypes, newVehicleType]);
      
      toast({
        title: "Sucesso",
        description: "Tipo de veículo criado com sucesso."
      });
    }

    setIsDialogOpen(false);
  };

  const openDeleteDialog = (vehicleType: VehicleType) => {
    setVehicleTypeToDelete(vehicleType);
    setDeleteDialogOpen(true);
  };

  const handleDelete = () => {
    if (!vehicleTypeToDelete) return;

    // TODO: Substituir por chamada DELETE /api/vehicle-types/:id
    setVehicleTypes(vehicleTypes.filter(vt => vt.id !== vehicleTypeToDelete.id));
    
    toast({
      title: "Sucesso",
      description: "Tipo de veículo excluído com sucesso."
    });

    setDeleteDialogOpen(false);
    setVehicleTypeToDelete(null);
  };

  // ============================================
  // 🎨 RENDERIZAÇÃO
  // ============================================

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tipos de Veículos</h1>
          <p className="text-muted-foreground">
            Gerencie os tipos de veículos cadastrados no sistema
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Tipo
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Tipos de Veículos</CardTitle>
          <CardDescription>
            Visualize e gerencie todos os tipos de veículos
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SmartTableHeader
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            placeholder="Buscar por nome ou descrição..."
            resultCount={filteredAndSortedData.length}
            totalCount={vehicleTypes.length}
          />

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">Imagem</TableHead>
                  <SortableTableHead
                    column="nome"
                    currentSortColumn={sortColumn}
                    sortDirection={sortDirection}
                    onSort={handleSort}
                  >
                    Nome
                  </SortableTableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead className="w-[100px] text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAndSortedData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                      Nenhum tipo de veículo encontrado.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAndSortedData.map((vehicleType) => (
                    <TableRow key={vehicleType.id} className="h-20">
                      <TableCell>
                        <Avatar className="h-16 w-16 rounded-md">
                          <AvatarImage 
                            src={vehicleType.imagemUrl || ""} 
                            alt={vehicleType.nome}
                            className="object-cover"
                          />
                          <AvatarFallback className="rounded-md bg-muted">
                            <Truck className="h-8 w-8 text-muted-foreground" />
                          </AvatarFallback>
                        </Avatar>
                      </TableCell>
                      <TableCell className="font-medium">{vehicleType.nome}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {vehicleType.descricao || "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(vehicleType)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDeleteDialog(vehicleType)}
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
        </CardContent>
      </Card>

      {/* Dialog de Criação/Edição */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingVehicleType ? "Editar Tipo de Veículo" : "Novo Tipo de Veículo"}
            </DialogTitle>
            <DialogDescription>
              {editingVehicleType
                ? "Atualize as informações do tipo de veículo"
                : "Preencha os dados para criar um novo tipo de veículo"}
            </DialogDescription>
          </DialogHeader>

          {loadingVehicleTypeData ? (
            <div className="flex flex-col items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="mt-2 text-sm text-muted-foreground">
                Carregando dados...
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome">
                  Nome <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) =>
                    setFormData({ ...formData, nome: e.target.value })
                  }
                  placeholder="Ex: Caminhão Carreta"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="descricao">Descrição</Label>
                <Textarea
                  id="descricao"
                  value={formData.descricao}
                  onChange={(e) =>
                    setFormData({ ...formData, descricao: e.target.value })
                  }
                  placeholder="Descreva o tipo de veículo..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="imagem">Imagem do Veículo</Label>
                <div className="space-y-3">
                  {imagePreview || formData.imagemUrl ? (
                    <div className="relative w-full h-48 sm:h-56 md:h-64 border-2 border-dashed rounded-lg overflow-hidden bg-muted/30">
                      <img 
                        src={imagePreview || formData.imagemUrl || ""} 
                        alt="Preview" 
                        className="w-full h-full object-contain"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 h-8 w-8"
                        onClick={removeImage}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center w-full h-48 sm:h-56 md:h-64 border-2 border-dashed rounded-lg bg-muted/30">
                      <Truck className="h-16 w-16 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Nenhuma imagem selecionada
                      </p>
                    </div>
                  )}
                  <Input
                    id="imagem"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageUpload}
                    className="cursor-pointer"
                  />
                  <p className="text-xs text-muted-foreground">
                    JPG, PNG ou WEBP. Máximo 500KB.
                  </p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              disabled={loadingVehicleTypeData}
            >
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={loadingVehicleTypeData}>
              {editingVehicleType ? "Salvar" : "Criar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de Confirmação de Exclusão */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="Excluir Tipo de Veículo"
        description="Esta ação não pode ser desfeita."
        itemName={vehicleTypeToDelete?.nome}
      />
    </div>
  );
}
