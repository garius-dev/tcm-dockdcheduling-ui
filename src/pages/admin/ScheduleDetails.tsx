import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, CheckCircle, PlayCircle, XCircle, RotateCcw, FileText } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "@/hooks/use-toast";
import { scheduleService, type Schedule } from "@/services/scheduleService";
import { ReworkConfirmationDialog } from "@/components/admin/ReworkConfirmationDialog";

const ScheduleDetails = () => {
  const { timeSlotId } = useParams<{ timeSlotId: string }>();
  const navigate = useNavigate();
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReworkDialog, setShowReworkDialog] = useState(false);

  // Carregar agendamento do serviço
  useEffect(() => {
    const loadSchedule = async () => {
      if (timeSlotId) {
        const data = await scheduleService.getScheduleById(timeSlotId);
        setSchedule(data);
      }
      setLoading(false);
    };
    loadSchedule();
  }, [timeSlotId]);

  // Sincronizar quando houver mudanças em outros lugares
  useEffect(() => {
    const handleSchedulesUpdate = async () => {
      if (timeSlotId) {
        const data = await scheduleService.getScheduleById(timeSlotId);
        setSchedule(data);
      }
    };

    window.addEventListener('schedules-updated', handleSchedulesUpdate);
    return () => window.removeEventListener('schedules-updated', handleSchedulesUpdate);
  }, [timeSlotId]);

  const handleCheckIn = async () => {
    if (!schedule) return;
    
    try {
      await scheduleService.checkIn(schedule.timeSlotId);
      toast({
        title: "Check-in realizado",
        description: "O agendamento foi marcado como check-in realizado."
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível realizar o check-in.",
        variant: "destructive"
      });
    }
  };

  const handleStartProcess = async () => {
    if (!schedule) return;
    
    try {
      await scheduleService.startProcess(schedule.timeSlotId);
      toast({
        title: "Processo iniciado",
        description: "O processo de coleta/entrega foi iniciado."
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível iniciar o processo.",
        variant: "destructive"
      });
    }
  };

  const handleFinalize = async () => {
    if (!schedule) return;
    
    try {
      await scheduleService.finalize(schedule.timeSlotId);
      toast({
        title: "Check-out realizado",
        description: "O agendamento foi finalizado com sucesso."
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível finalizar o agendamento.",
        variant: "destructive"
      });
    }
  };

  const handleMarkNotRealized = async () => {
    if (!schedule) return;
    
    try {
      await scheduleService.markNotRealized(schedule.timeSlotId);
      toast({
        title: "Marcado como não realizado",
        description: "O agendamento foi marcado como não realizado.",
        variant: "destructive"
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível marcar como não realizado.",
        variant: "destructive"
      });
    }
  };

  const handleRework = async () => {
    if (!schedule) return;

    try {
      await scheduleService.rework(schedule.timeSlotId);
      toast({
        title: "Sucesso",
        description: "Agendamento marcado como retrabalho. O processo foi resetado.",
      });
      navigate("/admin/schedules");
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível marcar o agendamento como retrabalho.",
        variant: "destructive",
      });
    }
  };

  const handleOpenInvoice = async (invoice: Schedule['invoiceFiles'][0]) => {
    try {
      // TODO: GET /api/storage/invoices/:fileId/signed-url
      // Response: ApiResponse<{ signedUrl: string }>
      
      // Por enquanto, usar URL mocada para demonstração
      const signedUrl = "#";
      
      const fileExtension = invoice.fileName?.toLowerCase().split('.').pop() || '';
      
      if (fileExtension === 'pdf') {
        // PDF: Abrir em nova aba
        window.open(signedUrl, '_blank');
        toast({
          title: "Abrindo PDF",
          description: "O arquivo foi aberto em uma nova aba"
        });
      } else if (fileExtension === 'xml') {
        // XML: Baixar arquivo
        const link = document.createElement('a');
        link.href = signedUrl;
        link.download = invoice.fileName || 'document.xml';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast({
          title: "Download iniciado",
          description: `${invoice.fileName} está sendo baixado`
        });
      } else {
        // Outros formatos: tentar abrir em nova aba
        window.open(signedUrl, '_blank');
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível abrir o arquivo",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (status: Schedule["status"]) => {
    const variants = {
      PENDENTE: { variant: "outline" as const, text: "Pendente", className: "" },
      ATRASADO: { variant: "destructive" as const, text: "Atrasado", className: "bg-orange-600 hover:bg-orange-700" },
      CHECK_IN: { variant: "default" as const, text: "Check-in Realizado", className: "" },
      EM_PROCESSO: { variant: "secondary" as const, text: "Em Processo", className: "" },
      FINALIZADO: { variant: "default" as const, text: "Finalizado", className: "bg-green-600 hover:bg-green-700" },
      NAO_REALIZADO: { variant: "destructive" as const, text: "Não Realizado", className: "" },
      RETRABALHO: { variant: "secondary" as const, text: "Retrabalho", className: "bg-purple-600 hover:bg-purple-700 text-white" }
    };
    
    const config = variants[status];
    return (
      <Badge variant={config.variant} className={config.className}>
        {config.text}
      </Badge>
    );
  };

  const formatDate = (dateStr: string) => {
    try {
      return format(parseISO(dateStr), "dd/MM/yyyy", { locale: ptBR });
    } catch {
      return dateStr;
    }
  };

  const formatDateTime = (dateStr: string | null) => {
    if (!dateStr) return "N/A";
    try {
      return format(parseISO(dateStr), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
    } catch {
      return dateStr;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  if (!schedule) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate("/admin/schedules")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>
        <Card>
          <CardContent className="flex items-center justify-center min-h-[400px]">
            <p className="text-muted-foreground">Agendamento não encontrado</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <Button variant="ghost" onClick={() => navigate("/admin/schedules")} className="mb-2">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para Agendamentos
          </Button>
          <h1 className="text-3xl font-bold tracking-tight">Detalhes do Agendamento</h1>
        </div>
        {getStatusBadge(schedule.status)}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Informações Principais */}
        <Card>
          <CardHeader>
            <CardTitle>Informações Principais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-muted-foreground">Data</Label>
                <p className="font-medium">{formatDate(schedule.date)}</p>
              </div>
              <div className="space-y-2">
                <Label className="text-muted-foreground">Hora</Label>
                <p className="font-medium">{schedule.time}</p>
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label className="text-muted-foreground">Cliente</Label>
              <p className="font-medium">{schedule.companyClientName || "N/A"}</p>
              <p className="text-sm text-muted-foreground">{schedule.companyClientCnpj || "N/A"}</p>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label className="text-muted-foreground">Endereço</Label>
              <p className="font-medium">{schedule.address || "N/A"}</p>
            </div>
          </CardContent>
        </Card>

        {/* Local e Infraestrutura */}
        <Card>
          <CardHeader>
            <CardTitle>Local e Infraestrutura</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-muted-foreground">Centro de Distribuição</Label>
              <p className="font-medium">{schedule.distributionCenter || "N/A"}</p>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label className="text-muted-foreground">Armazém</Label>
              <p className="font-medium">{schedule.warehouse || "N/A"}</p>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label className="text-muted-foreground">Doca</Label>
              <p className="font-medium">{schedule.dock || "N/A"}</p>
            </div>
          </CardContent>
        </Card>

        {/* Status e Timeline */}
        <Card>
          <CardHeader>
            <CardTitle>Status e Timeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-muted-foreground">Status Atual</Label>
              <div>{getStatusBadge(schedule.status)}</div>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle className={`h-5 w-5 mt-0.5 ${schedule.checkInAt ? "text-green-600" : "text-muted-foreground"}`} />
                <div className="flex-1">
                  <Label className="text-muted-foreground">Check-in</Label>
                  <p className="text-sm font-medium">{formatDateTime(schedule.checkInAt)}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle className={`h-5 w-5 mt-0.5 ${schedule.checkOutAt ? "text-green-600" : "text-muted-foreground"}`} />
                <div className="flex-1">
                  <Label className="text-muted-foreground">Check-out</Label>
                  <p className="text-sm font-medium">{formatDateTime(schedule.checkOutAt)}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notas Fiscais */}
        <Card>
          <CardHeader>
            <CardTitle>Notas Fiscais</CardTitle>
          </CardHeader>
          <CardContent>
            {schedule.invoiceFiles.length > 0 ? (
              <div className="space-y-2">
                {schedule.invoiceFiles.map((invoice) => (
                  <div 
                    key={invoice.fileId} 
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <span className="text-sm font-medium">{invoice.fileName || "Arquivo sem nome"}</span>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleOpenInvoice(invoice)}
                    >
                      Abrir
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Nenhuma nota fiscal anexada</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Ações */}
      <Card>
        <CardHeader>
          <CardTitle>Ações</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {(schedule.status === "PENDENTE" || schedule.status === "ATRASADO" || schedule.status === "RETRABALHO") && (
              <>
                <Button onClick={handleCheckIn} className="gap-2">
                  <CheckCircle className="h-4 w-4" />
                  Fazer Check-in
                </Button>
                <Button variant="destructive" onClick={handleMarkNotRealized} className="gap-2">
                  <XCircle className="h-4 w-4" />
                  Marcar como Não Realizado
                </Button>
              </>
            )}

            {schedule.status === "CHECK_IN" && (
              <>
                <Button onClick={handleStartProcess} className="gap-2">
                  <PlayCircle className="h-4 w-4" />
                  Iniciar Processo
                </Button>
                <Button variant="outline" onClick={handleFinalize} className="gap-2">
                  <CheckCircle className="h-4 w-4" />
                  Finalizar Check-out
                </Button>
              </>
            )}

            {schedule.status === "EM_PROCESSO" && (
              <Button onClick={handleFinalize} className="gap-2">
                <CheckCircle className="h-4 w-4" />
                Finalizar Check-out
              </Button>
            )}

            {(schedule.status === "FINALIZADO" || schedule.status === "NAO_REALIZADO") && (
              <>
                <Button 
                  variant="outline" 
                  onClick={() => setShowReworkDialog(true)}
                  className="gap-2 border-purple-600 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950"
                >
                  <RotateCcw className="h-4 w-4" />
                  Voltar Processo
                </Button>
                <ReworkConfirmationDialog 
                  open={showReworkDialog}
                  onOpenChange={setShowReworkDialog}
                  onConfirm={handleRework}
                />
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ScheduleDetails;
