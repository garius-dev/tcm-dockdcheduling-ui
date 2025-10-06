import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import TimeSelect from "@/components/ui/time-select";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { DeleteConfirmationDialog } from "@/components/ui/delete-confirmation-dialog";
import { CepInput } from "@/components/ui/cep-input";
import { useSmartTable } from "@/hooks/use-smart-table";
import { SmartTableHeader } from "@/components/ui/smart-table-header";
import { SortableTableHead } from "@/components/ui/sortable-table-head";

// ============================================
// 📦 TYPESCRIPT INTERFACES (API Models)
// ============================================

interface OperatingDay {
  dayOfWeek: number;    // 0 (Domingo) - 6 (Sábado)
  startTime: string;    // "HH:mm:ss"
  endTime: string;      // "HH:mm:ss"
  enabled: boolean;
}

interface DistributionCenter {
  id: string;
  nome: string;
  codigo: string;
  cep: string;
  endereco: string;
  bairro: string;
  cidade: string;
  uf: string;
  pais: string;
  operatingDays: OperatingDay[];
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
}

// ============================================
// HELPER FUNCTIONS & CONSTANTS
// ============================================
const WEEKDAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const getDefaultOperatingDays = (): OperatingDay[] => [
  { dayOfWeek: 0, startTime: "08:00:00", endTime: "18:00:00", enabled: false },  // Dom
  { dayOfWeek: 1, startTime: "08:00:00", endTime: "18:00:00", enabled: true },   // Seg
  { dayOfWeek: 2, startTime: "08:00:00", endTime: "18:00:00", enabled: true },   // Ter
  { dayOfWeek: 3, startTime: "08:00:00", endTime: "18:00:00", enabled: true },   // Qua
  { dayOfWeek: 4, startTime: "08:00:00", endTime: "18:00:00", enabled: true },   // Qui
  { dayOfWeek: 5, startTime: "08:00:00", endTime: "18:00:00", enabled: true },   // Sex
  { dayOfWeek: 6, startTime: "08:00:00", endTime: "18:00:00", enabled: false }   // Sáb
];

// ============================================
// DADOS MOCKADOS - EDITE AQUI CONFORME NECESSÁRIO
// ============================================
const MOCK_DISTRIBUTION_CENTERS = [
  {
    id: "cd-1",
    nome: "CD São Paulo",
    codigo: "SP01",
    cep: "01310-100",
    endereco: "Av. Paulista, 1000",
    bairro: "Bela Vista",
    cidade: "São Paulo",
    uf: "SP",
    pais: "Brasil",
    operatingDays: getDefaultOperatingDays()
  },
  {
    id: "cd-2",
    nome: "CD Rio de Janeiro",
    codigo: "RJ01",
    cep: "20040-020",
    endereco: "Av. Rio Branco, 500",
    bairro: "Centro",
    cidade: "Rio de Janeiro",
    uf: "RJ",
    pais: "Brasil",
    operatingDays: getDefaultOperatingDays()
  }
];
// ============================================

// ============================================
// OPERATING DAY ROW COMPONENT
// ============================================
interface OperatingDayRowProps {
  day: OperatingDay;
  label: string;
  onChange: (updatedDay: OperatingDay) => void;
}

const OperatingDayRow = ({ day, label, onChange }: OperatingDayRowProps) => {
  return (
    <div className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
      <div className="w-16 font-medium text-sm">{label}</div>
      
      <div className="flex items-center gap-2 min-w-[120px]">
        <Switch
          checked={day.enabled}
          onCheckedChange={(enabled) => onChange({ ...day, enabled })}
        />
        <span className="text-sm text-muted-foreground">
          {day.enabled ? "Aberto" : "Fechado"}
        </span>
      </div>
      
      <div className="flex items-center gap-2">
        <Label className="text-sm whitespace-nowrap">Início:</Label>
        <TimeSelect
          value={day.startTime.substring(0, 5)}
          onChange={(time) => onChange({ ...day, startTime: `${time}:00` })}
          disabled={!day.enabled}
          className="w-32"
        />
      </div>
      
      <div className="flex items-center gap-2">
        <Label className="text-sm whitespace-nowrap">Fim:</Label>
        <TimeSelect
          value={day.endTime.substring(0, 5)}
          onChange={(time) => onChange({ ...day, endTime: `${time}:00` })}
          disabled={!day.enabled}
          minTime={day.enabled ? day.startTime.substring(0, 5) : undefined}
          className="w-32"
        />
      </div>
    </div>
  );
};

const DistributionCenters = () => {
  // TODO: MUDAR para GET /api/distribution-centers
  // Response: ApiResponse<DistributionCenter[]>
  const [centers, setCenters] = useState<DistributionCenter[]>(MOCK_DISTRIBUTION_CENTERS);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCenter, setEditingCenter] = useState<DistributionCenter | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [centerToDelete, setCenterToDelete] = useState<DistributionCenter | null>(null);
  const [loadingCenterData, setLoadingCenterData] = useState(false);
  const { toast } = useToast();

  const {
    searchTerm,
    setSearchTerm,
    sortColumn,
    sortDirection,
    handleSort,
    filteredAndSortedData,
    isFiltered,
  } = useSmartTable({
    data: centers,
    searchableFields: ["codigo", "nome", "cidade", "uf", "endereco", "bairro", "cep"],
  });

  const [formData, setFormData] = useState({
    nome: "",
    codigo: "",
    cep: "",
    endereco: "",
    bairro: "",
    cidade: "",
    uf: "",
    pais: "Brasil",
    operatingDays: getDefaultOperatingDays()
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingCenter) {
      // TODO: MUDAR para PUT /api/distribution-centers/:id
      // Request: DistributionCenter
      // Response: ApiResponse<DistributionCenter>
      setCenters(centers.map(c => 
        c.id === editingCenter.id ? { ...formData, id: c.id } : c
      ));
      toast({ title: "Sucesso", description: "Centro de Distribuição atualizado com sucesso!" });
    } else {
      // TODO: MUDAR para POST /api/distribution-centers
      // Request: DistributionCenter
      // Response: ApiResponse<DistributionCenter>
      const newCenter = { ...formData, id: `cd-${Date.now()}` };
      setCenters([...centers, newCenter]);
      toast({ title: "Sucesso", description: "Centro de Distribuição cadastrado com sucesso!" });
    }
    
    handleCloseDialog();
  };

  const handleEdit = async (center: DistributionCenter) => {
    setIsDialogOpen(true);
    setLoadingCenterData(true);
    setEditingCenter(center);
    
    // ============================================
    // TODO: MUDAR para GET /api/distribution-centers/:id
    // Description: Busca dados completos do centro de distribuição
    // Response: ApiResponse<DistributionCenter>
    // Example: { 
    //   success: true, 
    //   data: { id, nome, ..., operatingDays: [...] }, 
    //   statusCode: 200 
    // }
    // ============================================
    
    // Simula delay de 1 segundo da API
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setFormData({
      ...center,
      operatingDays: center.operatingDays || getDefaultOperatingDays()
    });
    
    setLoadingCenterData(false);
  };

  const handleDelete = (center: DistributionCenter) => {
    setCenterToDelete(center);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (centerToDelete) {
      // TODO: MUDAR para DELETE /api/distribution-centers/:id
      // Response: ApiResponse<{ id: string }>
      setCenters(centers.filter(c => c.id !== centerToDelete.id));
      toast({ title: "Sucesso", description: "Centro de Distribuição excluído com sucesso!" });
      setCenterToDelete(null);
    }
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingCenter(null);
    setFormData({
      nome: "",
      codigo: "",
      cep: "",
      endereco: "",
      bairro: "",
      cidade: "",
      uf: "",
      pais: "Brasil",
      operatingDays: getDefaultOperatingDays()
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Centros de Distribuição</h1>
          <p className="text-muted-foreground">Gerencie os centros de distribuição da empresa</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingCenter(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Novo CD
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingCenter ? "Editar" : "Novo"} Centro de Distribuição</DialogTitle>
              <DialogDescription>
                Preencha os dados do centro de distribuição
              </DialogDescription>
            </DialogHeader>
            
            {loadingCenterData ? (
              <div className="flex flex-col items-center justify-center py-16 space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">
                  Carregando dados do centro de distribuição...
                </p>
              </div>
            ) : (
              <Tabs defaultValue="dados" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="dados">Dados Cadastrais</TabsTrigger>
                <TabsTrigger value="operacao">Dias de Operação</TabsTrigger>
              </TabsList>
              
              <form onSubmit={handleSubmit}>
                <TabsContent value="dados" className="space-y-4">
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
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
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cep">CEP *</Label>
                      <CepInput
                        id="cep"
                        value={formData.cep}
                        onChange={(e) => setFormData({ ...formData, cep: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="endereco">Endereço *</Label>
                      <Input
                        id="endereco"
                        value={formData.endereco}
                        onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="bairro">Bairro *</Label>
                        <Input
                          id="bairro"
                          value={formData.bairro}
                          onChange={(e) => setFormData({ ...formData, bairro: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="cidade">Cidade *</Label>
                        <Input
                          id="cidade"
                          value={formData.cidade}
                          onChange={(e) => setFormData({ ...formData, cidade: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="uf">UF *</Label>
                        <Input
                          id="uf"
                          value={formData.uf}
                          onChange={(e) => setFormData({ ...formData, uf: e.target.value })}
                          maxLength={2}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pais">País *</Label>
                        <Input
                          id="pais"
                          value={formData.pais}
                          onChange={(e) => setFormData({ ...formData, pais: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="operacao" className="space-y-4 py-4">
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium">Configure os dias e horários de operação</h3>
                    <p className="text-sm text-muted-foreground">
                      Defina quais dias da semana o CD está aberto e os horários de funcionamento.
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    {formData.operatingDays.map((day, index) => (
                      <OperatingDayRow
                        key={day.dayOfWeek}
                        day={day}
                        label={WEEKDAY_LABELS[day.dayOfWeek]}
                        onChange={(updatedDay) => {
                          const newOperatingDays = [...formData.operatingDays];
                          newOperatingDays[index] = updatedDay;
                          setFormData({ ...formData, operatingDays: newOperatingDays });
                        }}
                      />
                    ))}
                  </div>
                </TabsContent>
                
                <DialogFooter className="mt-6">
                  <Button type="button" variant="outline" onClick={handleCloseDialog}>
                    Cancelar
                  </Button>
                  <Button type="submit">
                    {editingCenter ? "Atualizar" : "Cadastrar"}
                  </Button>
                </DialogFooter>
              </form>
            </Tabs>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Centros Cadastrados</CardTitle>
          <CardDescription>Lista de todos os centros de distribuição</CardDescription>
        </CardHeader>
        <CardContent>
          <SmartTableHeader
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            placeholder="Buscar por código, nome, cidade, endereço..."
            resultCount={isFiltered ? filteredAndSortedData.length : undefined}
            totalCount={isFiltered ? centers.length : undefined}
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
                  column="cidade"
                  currentSortColumn={sortColumn}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                >
                  Cidade/UF
                </SortableTableHead>
                <SortableTableHead
                  column="endereco"
                  currentSortColumn={sortColumn}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                >
                  Endereço
                </SortableTableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAndSortedData.map((center) => (
                <TableRow key={center.id}>
                  <TableCell className="font-medium">{center.codigo}</TableCell>
                  <TableCell>{center.nome}</TableCell>
                  <TableCell>{center.cidade}/{center.uf}</TableCell>
                  <TableCell>{center.endereco}, {center.bairro}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(center)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(center)}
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
        title="Excluir Centro de Distribuição"
        description="Esta ação não pode ser desfeita. Todos os armazéns vinculados também serão afetados."
        itemName={centerToDelete?.nome}
      />
    </div>
  );
};

export default DistributionCenters;
