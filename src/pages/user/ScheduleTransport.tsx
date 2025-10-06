import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LicensePlateInput } from "@/components/ui/license-plate-input";
import { PhoneInput } from "@/components/ui/phone-input";
import { MaskedInput } from "@/components/ui/masked-input";
import {
  AlertCircle,
  AlertTriangle,
  Building,
  Calendar as CalendarIcon,
  CheckCircle,
  Clock,
  FileText,
  MapPin,
  Package,
  Phone,
  Truck,
  Upload,
  User,
  X,
  Car,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

// Mock Data - TODO: Replace with API calls
const MOCK_DISTRIBUTION_CENTERS = [
  {
    id: "cd-1",
    nome: "CD Guarulhos",
    diasFuncionamento: "Segunda a Sexta",
    horarioFuncionamento: "08:00 - 18:00",
    totalArmazens: 2,
    armazens: [
      { id: "arm-1", nome: "Armazém 1", docasDisponiveis: 4 },
      { id: "arm-2", nome: "Armazém 2", docasDisponiveis: 1 }
    ]
  },
  {
    id: "cd-2",
    nome: "CD São Paulo",
    diasFuncionamento: "Segunda a Sexta",
    horarioFuncionamento: "07:00 - 19:00",
    totalArmazens: 3,
    armazens: [
      { id: "arm-3", nome: "Armazém 1", docasDisponiveis: 6 },
      { id: "arm-4", nome: "Armazém 2", docasDisponiveis: 3 },
      { id: "arm-5", nome: "Armazém 3", docasDisponiveis: 2 }
    ]
  }
];

const MOCK_CLIENTS_BY_CD: Record<string, any[]> = {
  "cd-1": [
    { id: "cli-1", nome: "Yazaki", armazemId: "arm-1", armazemNome: "Armazém 1", docasDisponiveis: 2 },
    { id: "cli-2", nome: "Volks Resende", armazemId: "arm-1", armazemNome: "Armazém 1", docasDisponiveis: 2 },
    { id: "cli-3", nome: "Antex", armazemId: "arm-2", armazemNome: "Armazém 2", docasDisponiveis: 1 }
  ],
  "cd-2": [
    { id: "cli-4", nome: "Ford", armazemId: "arm-3", armazemNome: "Armazém 1", docasDisponiveis: 3 },
    { id: "cli-5", nome: "GM", armazemId: "arm-3", armazemNome: "Armazém 1", docasDisponiveis: 3 }
  ]
};

const MOCK_VEHICLE_TYPES = [
  { id: "vt-1", nome: "Veículo Leve", descricao: "Até 3,5 toneladas - Van, furgão pequeno", imagemUrl: "" },
  { id: "vt-2", nome: "Toco", descricao: "Caminhão de eixo simples - Até 16 toneladas", imagemUrl: "" },
  { id: "vt-3", nome: "Truck", descricao: "Caminhão de eixo duplo - Até 23 toneladas", imagemUrl: "" },
  { id: "vt-4", nome: "Carreta", descricao: "Conjunto cavalo + carreta - Até 45 toneladas", imagemUrl: "" }
];

const MOCK_TIME_SLOTS = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30", "13:00", "13:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
  "17:00", "17:30", "18:00"
];

const MOCK_DOCKS = [
  { id: "doc-1", numero: 1, nome: "Doca 1", tiposVeiculosAceitos: ["Carreta", "Truck", "Toco"] },
  { id: "doc-2", numero: 2, nome: "Doca 2", tiposVeiculosAceitos: ["Carreta", "Truck"] },
  { id: "doc-3", numero: 3, nome: "Doca 3", tiposVeiculosAceitos: ["Veículo Leve", "Toco"] }
];

const ScheduleTransport = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  
  // Estados para slots dinâmicos e loading
  const [timeSlots, setTimeSlots] = useState<any[]>([]);
  const [loadingTimeSlots, setLoadingTimeSlots] = useState(false);
  
  const [formData, setFormData] = useState({
    centroDistribuicaoId: "",
    clienteId: "",
    tipoOperacao: "" as "ENTREGA" | "COLETA" | "",
    tipoCarga: "" as "NORMAL" | "QUIMICO" | "",
    invoiceNumber: "", // Número da nota fiscal
    invoiceFiles: [] as File[],
    tipoVeiculoId: "",
    data: undefined as Date | undefined,
    horario: "",
    timeSlotId: "", // ID do slot de horário selecionado
    dockCode: "", // Código da doca selecionada
    docaId: "",
    motorista: {
      nome: "",
      placa: "",
      cpf: "",
      telefone: ""
    }
  });

  const progressPercentage = useMemo(() => {
    const percentages = [13, 25, 38, 50, 63, 75, 88, 100];
    return percentages[currentStep - 1];
  }, [currentStep]);

  const selectedCD = MOCK_DISTRIBUTION_CENTERS.find(cd => cd.id === formData.centroDistribuicaoId);
  const selectedClient = MOCK_CLIENTS_BY_CD[formData.centroDistribuicaoId]?.find(c => c.id === formData.clienteId);
  const selectedVehicle = MOCK_VEHICLE_TYPES.find(v => v.id === formData.tipoVeiculoId);
  const selectedDock = MOCK_DOCKS.find(d => d.id === formData.docaId);

  // Função para buscar horários disponíveis - Mock com loading
  // TODO: Substituir por chamada real à API
  // GET https://localhost:7024/api/v1/booking/slots?date={date}&clientCompanyId={clientId}&distributionCenterId={cdId}
  const fetchAvailableTimeSlots = async (date: Date) => {
    setLoadingTimeSlots(true);
    setTimeSlots([]);
    setFormData(prev => ({ ...prev, horario: "", timeSlotId: "", dockCode: "", docaId: "" }));
    
    try {
      // Simular delay de API (1.5 segundos)
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock de dados no formato da API real
      const mockApiResponse = {
        success: true,
        message: "Sucesso",
        data: [
          {
            date: format(date, 'yyyy-MM-dd'),
            time: "08:00:00",
            dateText: format(date, 'yyyy-MM-dd'),
            timeText: "08:00",
            dockSlots: [
              { timeSlotId: "1c8e4177-929c-4e94-9d93-4f026b233ff7", dockCode: "DOC-AR-GAR-0001" },
              { timeSlotId: "f0d04888-0cab-40ec-b28e-0c4f30099da5", dockCode: "DOC-AR-GAR-0002" }
            ]
          },
          {
            date: format(date, 'yyyy-MM-dd'),
            time: "08:30:00",
            dateText: format(date, 'yyyy-MM-dd'),
            timeText: "08:30",
            dockSlots: [
              { timeSlotId: "ca35c5a8-00c6-4837-83b6-14f8748e2369", dockCode: "DOC-AR-GAR-0001" }
            ]
          },
          {
            date: format(date, 'yyyy-MM-dd'),
            time: "09:00:00",
            dateText: format(date, 'yyyy-MM-dd'),
            timeText: "09:00",
            dockSlots: [
              { timeSlotId: "a1b2c3d4-e5f6-7890-abcd-ef1234567890", dockCode: "DOC-AR-GAR-0001" },
              { timeSlotId: "b2c3d4e5-f6a7-8901-bcde-f12345678901", dockCode: "DOC-AR-GAR-0002" },
              { timeSlotId: "c3d4e5f6-a7b8-9012-cdef-123456789012", dockCode: "DOC-AR-GAR-0003" }
            ]
          },
          {
            date: format(date, 'yyyy-MM-dd'),
            time: "09:30:00",
            dateText: format(date, 'yyyy-MM-dd'),
            timeText: "09:30",
            dockSlots: [
              { timeSlotId: "d4e5f6a7-b8c9-0123-def1-234567890123", dockCode: "DOC-AR-GAR-0002" }
            ]
          },
          {
            date: format(date, 'yyyy-MM-dd'),
            time: "10:00:00",
            dateText: format(date, 'yyyy-MM-dd'),
            timeText: "10:00",
            dockSlots: [
              { timeSlotId: "e5f6a7b8-c9d0-1234-ef12-345678901234", dockCode: "DOC-AR-GAR-0001" },
              { timeSlotId: "f6a7b8c9-d0e1-2345-f123-456789012345", dockCode: "DOC-AR-GAR-0003" }
            ]
          }
        ]
      };
      
      console.log('📦 Mock API Response - Slots disponíveis:', mockApiResponse);
      setTimeSlots(mockApiResponse.data);
      
    } catch (error) {
      console.error('❌ Erro ao buscar horários:', error);
      toast.error('Erro ao carregar horários disponíveis');
      setTimeSlots([]);
    } finally {
      setLoadingTimeSlots(false);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: return !!formData.centroDistribuicaoId;
      case 2: return !!formData.clienteId;
      case 3:
        if (formData.tipoOperacao === "ENTREGA") {
          return !!formData.tipoCarga;
        }
        return !!formData.tipoOperacao;
      case 4: return true; // Files are optional
      case 5: return !!formData.tipoVeiculoId;
      case 6: return !!formData.data && !!formData.horario;
      case 7: return !!formData.timeSlotId && !!formData.dockCode; // Validar timeSlotId e dockCode
      case 8:
        return !!(
          formData.motorista.nome &&
          formData.motorista.placa &&
          formData.motorista.cpf &&
          formData.motorista.telefone
        );
      default: return false;
    }
  };

  const handleNext = () => {
    if (canProceed() && currentStep < 8) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Função helper para formatar tamanho de arquivo
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  // Constante para limite total de tamanho (20MB)
  const MAX_TOTAL_FILE_SIZE = 20 * 1024 * 1024; // 20MB em bytes

  // Calcular tamanho total dos arquivos
  const totalFileSize = useMemo(() => {
    return formData.invoiceFiles.reduce((acc, file) => acc + file.size, 0);
  }, [formData.invoiceFiles]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      
      // Validar tipo de arquivo (XML ou PDF)
      const invalidFiles = newFiles.filter(file => 
        !file.name.toLowerCase().endsWith('.xml') && 
        !file.name.toLowerCase().endsWith('.pdf')
      );
      
      if (invalidFiles.length > 0) {
        toast.error(`Arquivo(s) inválido(s): ${invalidFiles.map(f => f.name).join(', ')}. Apenas arquivos XML ou PDF são aceitos.`);
        return;
      }
      
      // Validar tamanho total
      const newTotalSize = totalFileSize + newFiles.reduce((acc, file) => acc + file.size, 0);
      
      if (newTotalSize > MAX_TOTAL_FILE_SIZE) {
        toast.error(`O tamanho total dos arquivos excede o limite de 20MB. Tamanho atual: ${formatFileSize(totalFileSize)}`);
        return;
      }
      
      setFormData(prev => ({ ...prev, invoiceFiles: [...prev.invoiceFiles, ...newFiles] }));
      toast.success(`${newFiles.length} arquivo(s) adicionado(s) com sucesso`);
    }
  };

  const removeFile = (index: number) => {
    setFormData(prev => ({
      ...prev,
      invoiceFiles: prev.invoiceFiles.filter((_, i) => i !== index)
    }));
    toast.success('Arquivo removido');
  };

  const handleConfirm = async () => {
    // TODO: Substituir por chamada real à API
    // POST https://api.seusistema.com/api/v1/slots/{timeSlotId}/book
    
    try {
      // Preparar FormData para envio multipart/form-data
      const formDataToSend = new FormData();
      
      // Adicionar campos obrigatórios
      formDataToSend.append("schedulingType", formData.tipoOperacao);
      formDataToSend.append("clientCompanyId", formData.clienteId);
      formDataToSend.append("vehicleTypeId", formData.tipoVeiculoId);
      formDataToSend.append("vehiclePlate", formData.motorista.placa);
      formDataToSend.append("driverName", formData.motorista.nome);
      formDataToSend.append("driverContactPhone", formData.motorista.telefone);
      formDataToSend.append("driverCpf", formData.motorista.cpf);
      
      // Adicionar número da nota fiscal se fornecido
      if (formData.invoiceNumber) {
        formDataToSend.append("invoiceNumber", formData.invoiceNumber);
      }
      
      // Adicionar arquivos de nota fiscal
      formData.invoiceFiles.forEach((file) => {
        formDataToSend.append("invoices", file);
      });
      
      // Log detalhado para debug
      console.log('📤 Enviando agendamento para timeSlotId:', formData.timeSlotId);
      console.log('📋 Dados do formulário:', {
        schedulingType: formData.tipoOperacao,
        clientCompanyId: formData.clienteId,
        vehicleTypeId: formData.tipoVeiculoId,
        vehiclePlate: formData.motorista.placa,
        driverName: formData.motorista.nome,
        driverContactPhone: formData.motorista.telefone,
        driverCpf: formData.motorista.cpf,
        invoiceNumber: formData.invoiceNumber || '(não informado)',
        invoiceFiles: formData.invoiceFiles.map(f => f.name),
        timeSlotId: formData.timeSlotId,
        dockCode: formData.dockCode,
        data: formData.data ? format(formData.data, 'yyyy-MM-dd') : '',
        horario: formData.horario
      });
      
      // Simular chamada API
      // const response = await fetch(`https://localhost:7024/api/v1/slots/${formData.timeSlotId}/book`, {
      //   method: 'POST',
      //   headers: {
      //     'Authorization': 'Bearer <seu_token_jwt>',
      //     'Accept': 'application/json'
      //   },
      //   body: formDataToSend
      // });
      // const result = await response.json();
      
      toast.success("Agendamento criado com sucesso!");
      navigate("/user/my-schedules");
      
    } catch (error) {
      console.error('❌ Erro ao confirmar agendamento:', error);
      toast.error('Erro ao criar agendamento. Tente novamente.');
    }
  };

  const isWeekday = (date: Date) => {
    const day = date.getDay();
    return day !== 0 && day !== 6;
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Agendar Transporte</h1>
        <p className="text-muted-foreground mt-2">
          Siga as etapas para criar um novo agendamento
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <CardTitle>Etapa {currentStep} de 8</CardTitle>
              <Badge>{progressPercentage}% concluído</Badge>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step 1: Distribution Center */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Selecione o Centro de Distribuição</h3>
                <p className="text-sm text-muted-foreground">Escolha onde deseja realizar a operação</p>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {MOCK_DISTRIBUTION_CENTERS.map((cd) => (
                  <Card
                    key={cd.id}
                    className={cn(
                      "cursor-pointer transition-all duration-200 relative",
                      "hover:border-primary/50 hover:shadow-md",
                      formData.centroDistribuicaoId === cd.id 
                        ? "border-2 border-primary bg-primary/5 shadow-lg" 
                        : "border border-border"
                    )}
                    onClick={() => setFormData(prev => ({ ...prev, centroDistribuicaoId: cd.id, clienteId: "" }))}
                  >
                    {formData.centroDistribuicaoId === cd.id && (
                      <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground shadow-md">
                        Selecionado
                      </Badge>
                    )}
                    <CardHeader>
                      <CardTitle className="text-base">{cd.nome}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Building className="h-4 w-4" />
                          <Badge variant="secondary" className="ml-auto">
                            {cd.totalArmazens} armazéns
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span>{cd.diasFuncionamento}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span>{cd.horarioFuncionamento}</span>
                        </div>
                        <div className="space-y-1 mt-3">
                          {cd.armazens.map(arm => (
                            <p key={arm.id} className="text-xs">
                              <span className="font-medium">{arm.nome}:</span> {arm.docasDisponiveis} docas disponíveis
                            </p>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Client */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Selecione o Cliente</h3>
                <p className="text-sm text-muted-foreground">Clientes autorizados para {selectedCD?.nome}</p>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {MOCK_CLIENTS_BY_CD[formData.centroDistribuicaoId]?.map((client) => (
                  <Card
                    key={client.id}
                    className={cn(
                      "cursor-pointer transition-all duration-200 relative",
                      "hover:border-primary/50 hover:shadow-md",
                      formData.clienteId === client.id 
                        ? "border-2 border-primary bg-primary/5 shadow-lg" 
                        : "border border-border"
                    )}
                    onClick={() => setFormData(prev => ({ ...prev, clienteId: client.id }))}
                  >
                    {formData.clienteId === client.id && (
                      <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground shadow-md">
                        Selecionado
                      </Badge>
                    )}
                    <CardHeader className="flex-row items-center gap-4 space-y-0">
                      <Avatar className="h-12 w-12 shrink-0">
                        <AvatarFallback className="bg-primary/10">
                          <Building className="h-6 w-6 text-primary" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base">{client.nome}</CardTitle>
                        <CardDescription className="text-sm mt-1">
                          {client.armazemNome}
                        </CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{client.docasDisponiveis} docas disponíveis</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Operation & Cargo Type */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-2">Tipo de Operação</h3>
                <p className="text-sm text-muted-foreground">Selecione o tipo de operação que será realizada</p>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <Card
                  className={cn(
                    "cursor-pointer transition-all duration-200 relative",
                    "hover:border-primary/50 hover:shadow-md",
                    formData.tipoOperacao === "ENTREGA" 
                      ? "border-2 border-primary bg-primary/5 shadow-lg" 
                      : "border border-border"
                  )}
                  onClick={() => setFormData(prev => ({ ...prev, tipoOperacao: "ENTREGA", tipoCarga: "" }))}
                >
                  {formData.tipoOperacao === "ENTREGA" && (
                    <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground shadow-md">
                      Selecionado
                    </Badge>
                  )}
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Package className="h-8 w-8 text-primary" />
                      <div>
                        <CardTitle className="text-base">Entrega</CardTitle>
                        <CardDescription>
                          Entrega de mercadorias no centro de distribuição
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
                <Card
                  className={cn(
                    "cursor-pointer transition-all duration-200 relative",
                    "hover:border-primary/50 hover:shadow-md",
                    formData.tipoOperacao === "COLETA" 
                      ? "border-2 border-primary bg-primary/5 shadow-lg" 
                      : "border border-border"
                  )}
                  onClick={() => setFormData(prev => ({ ...prev, tipoOperacao: "COLETA", tipoCarga: "" }))}
                >
                  {formData.tipoOperacao === "COLETA" && (
                    <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground shadow-md">
                      Selecionado
                    </Badge>
                  )}
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Truck className="h-8 w-8 text-primary" />
                      <div>
                        <CardTitle className="text-base">Coleta</CardTitle>
                        <CardDescription>
                          Coleta de mercadorias do centro de distribuição
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              </div>

              {formData.tipoOperacao === "ENTREGA" && (
                <>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Tipo de Carga</h3>
                    <p className="text-sm text-muted-foreground">Selecione o tipo de carga que será transportada</p>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Card
                      className={cn(
                        "cursor-pointer transition-all duration-200 relative",
                        "hover:border-primary/50 hover:shadow-md",
                        formData.tipoCarga === "NORMAL" 
                          ? "border-2 border-primary bg-primary/5 shadow-lg" 
                          : "border border-border"
                      )}
                      onClick={() => setFormData(prev => ({ ...prev, tipoCarga: "NORMAL" }))}
                    >
                      {formData.tipoCarga === "NORMAL" && (
                        <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground shadow-md">
                          Selecionado
                        </Badge>
                      )}
                      <CardHeader>
                        <div className="flex items-center gap-3">
                          <Package className="h-6 w-6 text-primary" />
                          <div>
                            <CardTitle className="text-base">Carga Normal</CardTitle>
                            <CardDescription>
                              Produtos convencionais sem restrições especiais
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                    </Card>
                    <Card
                      className={cn(
                        "cursor-pointer transition-all duration-200 relative border-orange-500/20",
                        "hover:border-primary/50 hover:shadow-md",
                        formData.tipoCarga === "QUIMICO" 
                          ? "border-2 border-primary bg-primary/5 shadow-lg" 
                          : "border border-orange-500/20"
                      )}
                      onClick={() => setFormData(prev => ({ ...prev, tipoCarga: "QUIMICO" }))}
                    >
                      {formData.tipoCarga === "QUIMICO" && (
                        <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground shadow-md">
                          Selecionado
                        </Badge>
                      )}
                      <CardHeader>
                        <div className="flex items-center gap-3">
                          <AlertTriangle className="h-6 w-6 text-orange-500" />
                          <div>
                            <CardTitle className="text-base">Químico Perigoso</CardTitle>
                            <CardDescription>
                              Produtos químicos que requerem manuseio especial
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <Alert className="border-orange-500/50 bg-orange-50 dark:bg-orange-950/20">
                          <div className="flex items-center justify-center gap-2">
                            <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                            <AlertDescription className="text-sm font-medium text-orange-700 dark:text-orange-300 text-center">
                              Disponível apenas às quartas-feiras
                            </AlertDescription>
                          </div>
                        </Alert>
                      </CardContent>
                    </Card>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Step 4: Invoice Upload */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Informações da Nota Fiscal (Opcional)</h3>
                <p className="text-sm text-muted-foreground">Informe o número da nota fiscal e anexe os arquivos XML ou PDF (máximo 20MB no total)</p>
              </div>
              
              {/* Campo para número da nota fiscal */}
              <div className="space-y-2">
                <Label htmlFor="invoice-number">Número da Nota Fiscal</Label>
                <Input
                  id="invoice-number"
                  placeholder="Ex: NF123456"
                  value={formData.invoiceNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, invoiceNumber: e.target.value }))}
                />
              </div>

              {/* Barra de progresso de tamanho */}
              {formData.invoiceFiles.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Espaço utilizado</span>
                    <span className="font-medium">
                      {formatFileSize(totalFileSize)} / 20 MB ({Math.round((totalFileSize / MAX_TOTAL_FILE_SIZE) * 100)}%)
                    </span>
                  </div>
                  <Progress 
                    value={(totalFileSize / MAX_TOTAL_FILE_SIZE) * 100} 
                    className={cn(
                      "h-2",
                      totalFileSize > MAX_TOTAL_FILE_SIZE * 0.9 && "bg-orange-200"
                    )}
                  />
                  {totalFileSize > MAX_TOTAL_FILE_SIZE * 0.9 && (
                    <p className="text-sm text-orange-600 dark:text-orange-400">
                      <AlertTriangle className="h-3 w-3 inline mr-1" />
                      Próximo do limite de tamanho
                    </p>
                  )}
                </div>
              )}

              <div className="border-2 border-dashed rounded-lg p-12 text-center space-y-4">
                <Upload className="h-16 w-16 mx-auto text-muted-foreground" />
                <div>
                  <p className="text-lg font-medium">Clique para selecionar arquivos XML ou PDF</p>
                  <p className="text-sm text-muted-foreground">Apenas arquivos .xml e .pdf são aceitos</p>
                </div>
                <Button 
                  onClick={() => document.getElementById('file-input')?.click()}
                  disabled={totalFileSize >= MAX_TOTAL_FILE_SIZE}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  {totalFileSize >= MAX_TOTAL_FILE_SIZE ? 'Limite atingido' : 'Selecionar Arquivos'}
                </Button>
                <input
                  id="file-input"
                  type="file"
                  accept=".xml,.pdf"
                  multiple
                  className="hidden"
                  onChange={handleFileSelect}
                />
              </div>

              {formData.invoiceFiles.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">{formData.invoiceFiles.length} arquivo(s) selecionado(s)</p>
                  {formData.invoiceFiles.map((file, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                      <FileText className="h-5 w-5 text-primary shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{file.name}</p>
                        <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => removeFile(index)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Informação importante</AlertTitle>
                <AlertDescription>
                  O número e arquivo NF-e são opcionais, mas podem agilizar o processo de conferência na chegada. Limite total: 20MB.
                </AlertDescription>
              </Alert>
            </div>
          )}

          {/* Step 5: Vehicle Type */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Selecione o Tipo de Veículo</h3>
                <p className="text-sm text-muted-foreground">Escolha o tipo de veículo que será utilizado</p>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {MOCK_VEHICLE_TYPES.map((vehicle) => (
                  <Card
                    key={vehicle.id}
                    className={cn(
                      "cursor-pointer transition-all duration-200 relative",
                      "hover:border-primary/50 hover:shadow-md",
                      formData.tipoVeiculoId === vehicle.id 
                        ? "border-2 border-primary bg-primary/5 shadow-lg" 
                        : "border border-border"
                    )}
                    onClick={() => setFormData(prev => ({ ...prev, tipoVeiculoId: vehicle.id }))}
                  >
                    {formData.tipoVeiculoId === vehicle.id && (
                      <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground shadow-md">
                        Selecionado
                      </Badge>
                    )}
                    <CardHeader className="flex-row items-center gap-4 space-y-0">
                      <Avatar className="h-14 w-14 shrink-0">
                        <AvatarImage src={vehicle.imagemUrl} className="object-cover" />
                        <AvatarFallback>
                          <Truck className="h-7 w-7" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base">{vehicle.nome}</CardTitle>
                        <CardDescription className="line-clamp-2">{vehicle.descricao}</CardDescription>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
              <Alert>
                <Truck className="h-4 w-4" />
                <AlertDescription>
                  Certifique-se de selecionar o tipo correto do veículo, pois isso pode afetar a disponibilidade de docas.
                </AlertDescription>
              </Alert>
            </div>
          )}

          {/* Step 6: Date & Time */}
          {currentStep === 6 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Selecione Data e Horário</h3>
                <p className="text-sm text-muted-foreground">Escolha quando deseja realizar o transporte</p>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <Label className="mb-3 block">Selecionar Data</Label>
                  <p className="text-sm text-muted-foreground mb-6">
                    Escolha uma data disponível (segunda a sexta)
                  </p>
                  <div className="flex justify-center mt-4">
                    <Calendar
                      mode="single"
                      selected={formData.data}
                      onSelect={(date) => {
                        if (date) {
                          setFormData(prev => ({ ...prev, data: date, horario: "", timeSlotId: "" }));
                          fetchAvailableTimeSlots(date);
                        }
                      }}
                      disabled={(date) => !isWeekday(date) || date < new Date()}
                      className="rounded-md border p-4 w-fit scale-110"
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Label>Horários Disponíveis</Label>
                    {formData.data && (
                      <p className="text-sm text-muted-foreground">
                        {format(formData.data, "dd/MM/yyyy", { locale: ptBR })}
                      </p>
                    )}
                  </div>
                  {formData.data ? (
                    <>
                      {loadingTimeSlots ? (
                        <div className="flex flex-col items-center justify-center py-12 space-y-3">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                          <p className="text-sm text-muted-foreground">Carregando horários disponíveis...</p>
                        </div>
                      ) : timeSlots.length > 0 ? (
                        <>
                          <Badge className="mb-4">Disponíveis ({timeSlots.length})</Badge>
                          <div className="grid grid-cols-3 gap-2 max-h-96 overflow-y-auto">
                            {timeSlots.map((slot) => (
                              <Button
                                key={slot.timeText}
                                variant={formData.horario === slot.timeText ? "default" : "outline"}
                                onClick={() => setFormData(prev => ({ 
                                  ...prev, 
                                  horario: slot.timeText
                                }))}
                                size="sm"
                                className="relative flex items-center justify-center gap-1"
                              >
                                <span>{slot.timeText}</span>
                                <Badge 
                                  variant="secondary" 
                                  className="text-xs px-1 py-0 h-4 min-w-[1rem]"
                                >
                                  {slot.dockSlots.length}
                                </Badge>
                              </Button>
                            ))}
                          </div>
                        </>
                      ) : (
                        <div className="text-center py-8">
                          <AlertCircle className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                          <p className="text-sm text-muted-foreground">
                            Nenhum horário disponível para esta data
                          </p>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Selecione uma data para ver os horários disponíveis
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 7: Dock Selection */}
          {currentStep === 7 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Selecione a Doca</h3>
                <p className="text-sm text-muted-foreground">
                  Docas disponíveis para {formData.horario} em {formData.data && format(formData.data, "dd/MM/yyyy", { locale: ptBR })}
                </p>
              </div>
              
              {(() => {
                const selectedSlot = timeSlots.find(slot => slot.timeText === formData.horario);
                const availableDocks = selectedSlot?.dockSlots || [];
                
                if (availableDocks.length === 0) {
                  return (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        Nenhuma doca disponível para este horário.
                      </AlertDescription>
                    </Alert>
                  );
                }
                
                return (
                  <>
                    <Badge className="mb-4">
                      {availableDocks.length} {availableDocks.length === 1 ? 'doca disponível' : 'docas disponíveis'}
                    </Badge>
                    <div className="grid md:grid-cols-3 gap-4">
                      {availableDocks.map((dockSlot: any) => (
                        <Card
                          key={dockSlot.timeSlotId}
                          className={cn(
                            "cursor-pointer transition-all duration-200 relative",
                            "hover:border-primary/50 hover:shadow-md",
                            formData.timeSlotId === dockSlot.timeSlotId 
                              ? "border-2 border-primary bg-primary/5 shadow-lg" 
                              : "border border-border"
                          )}
                          onClick={() => setFormData(prev => ({ 
                            ...prev, 
                            timeSlotId: dockSlot.timeSlotId,
                            dockCode: dockSlot.dockCode,
                            docaId: dockSlot.timeSlotId
                          }))}
                        >
                          <CardHeader>
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-base">{dockSlot.dockCode}</CardTitle>
                              <Badge 
                                variant={formData.timeSlotId === dockSlot.timeSlotId ? "default" : "secondary"}
                                className={cn(
                                  formData.timeSlotId === dockSlot.timeSlotId && "bg-primary text-primary-foreground"
                                )}
                              >
                                {formData.timeSlotId === dockSlot.timeSlotId ? "Selecionado" : "Disponível"}
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <p className="text-xs text-muted-foreground font-mono">
                              ID: {dockSlot.timeSlotId.substring(0, 8)}...
                            </p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {/* Step 8: Driver Info & Review */}
          {currentStep === 8 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-2">Dados do Motorista</h3>
                <p className="text-sm text-muted-foreground">Informe os dados do motorista responsável</p>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="driver-name">Nome do Motorista *</Label>
                  <Input
                    id="driver-name"
                    placeholder="Digite o nome completo"
                    value={formData.motorista.nome}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      motorista: { ...prev.motorista, nome: e.target.value }
                    }))}
                  />
                </div>
                <div>
                  <Label htmlFor="driver-plate">Placa do Veículo *</Label>
                  <LicensePlateInput
                    id="driver-plate"
                    value={formData.motorista.placa}
                    onChange={(value) => setFormData(prev => ({
                      ...prev,
                      motorista: { ...prev.motorista, placa: value }
                    }))}
                    placeholder="ABC-1234 ou ABC-1D23"
                  />
                </div>
                <div>
                  <Label htmlFor="driver-cpf">CPF do Motorista *</Label>
                  <MaskedInput
                    id="driver-cpf"
                    mask="999.999.999-99"
                    value={formData.motorista.cpf}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      motorista: { ...prev.motorista, cpf: e.target.value }
                    }))}
                    placeholder="000.000.000-00"
                  />
                </div>
                <div>
                  <Label htmlFor="driver-phone">Telefone de Contato *</Label>
                  <PhoneInput
                    id="driver-phone"
                    value={formData.motorista.telefone}
                    onChange={(value) => setFormData(prev => ({
                      ...prev,
                      motorista: { ...prev.motorista, telefone: value }
                    }))}
                  />
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-2">Revisão do Agendamento</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Revise todas as informações antes de confirmar
                </p>

                <div className="grid md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Local e Operação</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-start gap-3">
                        <MapPin className="h-5 w-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-medium">{selectedCD?.nome}</p>
                          <p className="text-sm text-muted-foreground">Centro de Distribuição</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Building className="h-5 w-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-medium">{selectedClient?.nome}</p>
                          <p className="text-sm text-muted-foreground">
                            {selectedClient?.armazemNome} - {formData.dockCode || "Doca não selecionada"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Package className="h-5 w-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-medium">{formData.tipoOperacao}</p>
                          {formData.tipoCarga && (
                            <p className="text-sm text-muted-foreground">Carga: {formData.tipoCarga}</p>
                          )}
                        </div>
                      </div>
                      {formData.invoiceNumber && (
                        <div className="flex items-start gap-3">
                          <FileText className="h-5 w-5 text-primary mt-0.5" />
                          <div>
                            <p className="font-medium">{formData.invoiceNumber}</p>
                            <p className="text-sm text-muted-foreground">Nota Fiscal</p>
                          </div>
                        </div>
                      )}
                      {formData.timeSlotId && (
                        <div className="flex items-start gap-3 pt-2 border-t">
                          <div className="text-xs text-muted-foreground font-mono">
                            <p><span className="font-semibold">Time Slot ID:</span> {formData.timeSlotId}</p>
                            <p><span className="font-semibold">Doca:</span> {formData.dockCode}</p>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Data e Horário</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-start gap-3">
                        <CalendarIcon className="h-5 w-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-medium">
                            {formData.data && format(formData.data, "EEEE, dd/MM/yyyy", { locale: ptBR })}
                          </p>
                          <p className="text-sm text-muted-foreground">Data do agendamento</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Clock className="h-5 w-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-medium">{formData.horario}</p>
                          <p className="text-sm text-muted-foreground">Horário agendado</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Truck className="h-5 w-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-medium">{selectedVehicle?.nome}</p>
                          <p className="text-sm text-muted-foreground">Tipo de veículo</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle className="text-base">Dados do Motorista</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="flex items-center gap-3">
                        <User className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-medium">{formData.motorista.nome}</p>
                          <p className="text-xs text-muted-foreground">Nome do motorista</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Car className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-medium">{formData.motorista.placa}</p>
                          <p className="text-xs text-muted-foreground">Placa do veículo</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-medium">{formData.motorista.telefone}</p>
                          <p className="text-xs text-muted-foreground">Telefone</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Alert className="mt-6">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Próximos passos:</AlertTitle>
                  <AlertDescription>
                    Após confirmar, você receberá um e-mail com os detalhes do agendamento.
                    Chegue com 15 minutos de antecedência para realizar o check-in.
                  </AlertDescription>
                </Alert>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between pt-6 border-t">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 1}
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Anterior
            </Button>

            {currentStep < 8 ? (
              <Button onClick={handleNext} disabled={!canProceed()}>
                Próximo
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={handleConfirm} disabled={!canProceed()} size="lg">
                <CheckCircle className="mr-2 h-5 w-5" />
                Confirmar Agendamento
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ScheduleTransport;
