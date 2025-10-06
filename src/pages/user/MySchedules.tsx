import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, XCircle, CalendarIcon, X, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";
import { useSmartTable } from "@/hooks/use-smart-table";
import { SmartTableHeader } from "@/components/ui/smart-table-header";
import { SortableTableHead } from "@/components/ui/sortable-table-head";
import { cn } from "@/lib/utils";
import { scheduleService, getScheduleStatus, type Schedule } from "@/services/scheduleService";
import { CancelScheduleDialog } from "@/components/user/CancelScheduleDialog";

const MySchedules = () => {
  const navigate = useNavigate();
  
  // TODO: MUDAR para GET /api/user/schedules
  // Response: ApiResponse<Schedule[]>
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [dateFilter, setDateFilter] = useState<Date | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<"pendentes" | "historico">("pendentes");

  // Carregar agendamentos do serviço
  useEffect(() => {
    const loadSchedules = async () => {
      const data = await scheduleService.getAllSchedules();
      setSchedules(data);
    };
    loadSchedules();
  }, []);

  // Sincronizar com localStorage quando houver mudanças
  useEffect(() => {
    const handleSchedulesUpdate = async () => {
      const data = await scheduleService.getAllSchedules();
      setSchedules(data);
    };

    window.addEventListener('schedules-updated', handleSchedulesUpdate);
    return () => window.removeEventListener('schedules-updated', handleSchedulesUpdate);
  }, []);

  const pendingSchedules = useMemo(() => {
    return schedules
      .map(s => ({ ...s, calculatedStatus: getScheduleStatus(s) }))
      .filter(s => 
        s.calculatedStatus === "PENDENTE" || 
        s.calculatedStatus === "ATRASADO" || 
        s.calculatedStatus === "RETRABALHO" || 
        s.calculatedStatus === "CHECK_IN" || 
        s.calculatedStatus === "EM_PROCESSO"
      );
  }, [schedules]);

  const historySchedules = useMemo(() => {
    return schedules
      .map(s => ({ ...s, calculatedStatus: getScheduleStatus(s) }))
      .filter(s => 
        s.calculatedStatus === "FINALIZADO" || 
        s.calculatedStatus === "NAO_REALIZADO"
      );
  }, [schedules]);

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

  const customFilteredPending = useMemo(() => {
    let filtered = pendingSchedules;
    
    if (dateFilter) {
      const filterDateStr = format(dateFilter, "yyyy-MM-dd");
      filtered = filtered.filter(schedule => {
        const scheduleDateStr = format(parseISO(schedule.date), "yyyy-MM-dd");
        return scheduleDateStr === filterDateStr;
      });
    }
    
    return filtered;
  }, [pendingSchedules, dateFilter]);

  const customFilteredHistory = useMemo(() => {
    let filtered = historySchedules;
    
    if (dateFilter) {
      const filterDateStr = format(dateFilter, "yyyy-MM-dd");
      filtered = filtered.filter(schedule => {
        const scheduleDateStr = format(parseISO(schedule.date), "yyyy-MM-dd");
        return scheduleDateStr === filterDateStr;
      });
    }
    
    return filtered;
  }, [historySchedules, dateFilter]);

  const pendingTable = useSmartTable({
    data: customFilteredPending,
    searchableFields: ["date", "time", "companyClientName", "warehouse", "dock"],
  });

  const historyTable = useSmartTable({
    data: customFilteredHistory,
    searchableFields: ["date", "time", "companyClientName", "warehouse", "dock"],
  });

  const currentTable = activeTab === "pendentes" ? pendingTable : historyTable;

  const clearDateFilter = () => setDateFilter(undefined);
  const hasActiveFilters = dateFilter !== undefined;

  const handleViewDetails = async (schedule: Schedule) => {
    setDetailsLoading(true);
    setDetailsDialogOpen(true);
    
    try {
      // TODO: GET /api/user/schedules/:timeSlotId
      // Response: ApiResponse<Schedule>
      const fullSchedule = await scheduleService.getScheduleById(schedule.timeSlotId);
      setSelectedSchedule(fullSchedule);
    } catch (error) {
      toast.error("Erro ao carregar detalhes do agendamento");
      setDetailsDialogOpen(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleCancelClick = (schedule: Schedule) => {
    setSelectedSchedule(schedule);
    setCancelDialogOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedSchedule) return;

    // TODO: PATCH /api/user/schedules/:timeSlotId/cancel
    try {
      await scheduleService.markNotRealized(selectedSchedule.timeSlotId);
      toast.success("Agendamento cancelado com sucesso");
      setCancelDialogOpen(false);
      setSelectedSchedule(null);
    } catch (error) {
      toast.error("Erro ao cancelar agendamento");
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
        toast.success("Abrindo PDF em nova aba");
      } else if (fileExtension === 'xml') {
        // XML: Baixar arquivo
        const link = document.createElement('a');
        link.href = signedUrl;
        link.download = invoice.fileName || 'document.xml';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success(`Download de ${invoice.fileName} iniciado`);
      } else {
        // Outros formatos: tentar abrir em nova aba
        window.open(signedUrl, '_blank');
      }
    } catch (error) {
      toast.error("Erro ao abrir arquivo");
    }
  };

  const canCancel = (status: Schedule["status"]) => {
    return ["PENDENTE", "ATRASADO"].includes(status);
  };

  const formatDate = (dateStr: string) => {
    try {
      return format(parseISO(dateStr), "dd/MM/yyyy", { locale: ptBR });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Meus Agendamentos</h1>
          <p className="text-muted-foreground">
            Visualize e gerencie seus agendamentos de transporte
          </p>
        </div>
        <Button onClick={() => navigate("/user/schedule")}>
          Novo Agendamento
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="pendentes">
            Pendentes ({pendingSchedules.length})
          </TabsTrigger>
          <TabsTrigger value="historico">
            Histórico ({historySchedules.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pendentes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Agendamentos Pendentes</CardTitle>
              <CardDescription>Agendamentos futuros e em andamento</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap items-end gap-4 mb-4">
                <div className="flex flex-col gap-2">
                  <Label>Filtrar por Data</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-[240px] justify-start text-left font-normal",
                          !dateFilter && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateFilter ? format(dateFilter, "dd/MM/yyyy", { locale: ptBR }) : "Selecione uma data"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={dateFilter}
                        onSelect={setDateFilter}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {hasActiveFilters && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearDateFilter}
                    className="self-end"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Limpar Filtros
                  </Button>
                )}
              </div>

              <SmartTableHeader
                searchTerm={currentTable.searchTerm}
                onSearchChange={currentTable.setSearchTerm}
                placeholder="Buscar por data, hora, cliente, armazém ou doca..."
                resultCount={currentTable.isFiltered || hasActiveFilters ? currentTable.filteredAndSortedData.length : undefined}
                totalCount={currentTable.isFiltered || hasActiveFilters ? pendingSchedules.length : undefined}
              />
              <Table>
                <TableHeader>
                  <TableRow>
                    <SortableTableHead
                      column="date"
                      currentSortColumn={currentTable.sortColumn}
                      sortDirection={currentTable.sortDirection}
                      onSort={currentTable.handleSort}
                    >
                      Data
                    </SortableTableHead>
                    <SortableTableHead
                      column="time"
                      currentSortColumn={currentTable.sortColumn}
                      sortDirection={currentTable.sortDirection}
                      onSort={currentTable.handleSort}
                    >
                      Hora
                    </SortableTableHead>
                    <SortableTableHead
                      column="companyClientName"
                      currentSortColumn={currentTable.sortColumn}
                      sortDirection={currentTable.sortDirection}
                      onSort={currentTable.handleSort}
                    >
                      Cliente
                    </SortableTableHead>
                    <TableHead>Armazém</TableHead>
                    <TableHead>Doca</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentTable.filteredAndSortedData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                        Nenhum agendamento encontrado
                      </TableCell>
                    </TableRow>
                  ) : (
                    currentTable.filteredAndSortedData.map((schedule) => (
                      <TableRow key={schedule.timeSlotId}>
                        <TableCell className="font-medium">{formatDate(schedule.date)}</TableCell>
                        <TableCell>{schedule.time}</TableCell>
                        <TableCell>{schedule.companyClientName || "N/A"}</TableCell>
                        <TableCell>{schedule.warehouse || "N/A"}</TableCell>
                        <TableCell>{schedule.dock || "N/A"}</TableCell>
                        <TableCell>{getStatusBadge(schedule.calculatedStatus)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleViewDetails(schedule)}
                              title="Visualizar"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {canCancel(schedule.calculatedStatus) && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleCancelClick(schedule)}
                                title="Cancelar Agendamento"
                              >
                                <XCircle className="h-4 w-4 text-destructive" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="historico" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Histórico de Agendamentos</CardTitle>
              <CardDescription>Agendamentos finalizados e não realizados</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap items-end gap-4 mb-4">
                <div className="flex flex-col gap-2">
                  <Label>Filtrar por Data</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-[240px] justify-start text-left font-normal",
                          !dateFilter && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateFilter ? format(dateFilter, "dd/MM/yyyy", { locale: ptBR }) : "Selecione uma data"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={dateFilter}
                        onSelect={setDateFilter}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {hasActiveFilters && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearDateFilter}
                    className="self-end"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Limpar Filtros
                  </Button>
                )}
              </div>

              <SmartTableHeader
                searchTerm={currentTable.searchTerm}
                onSearchChange={currentTable.setSearchTerm}
                placeholder="Buscar por data, hora, cliente, armazém ou doca..."
                resultCount={currentTable.isFiltered || hasActiveFilters ? currentTable.filteredAndSortedData.length : undefined}
                totalCount={currentTable.isFiltered || hasActiveFilters ? historySchedules.length : undefined}
              />
              <Table>
                <TableHeader>
                  <TableRow>
                    <SortableTableHead
                      column="date"
                      currentSortColumn={currentTable.sortColumn}
                      sortDirection={currentTable.sortDirection}
                      onSort={currentTable.handleSort}
                    >
                      Data
                    </SortableTableHead>
                    <SortableTableHead
                      column="time"
                      currentSortColumn={currentTable.sortColumn}
                      sortDirection={currentTable.sortDirection}
                      onSort={currentTable.handleSort}
                    >
                      Hora
                    </SortableTableHead>
                    <SortableTableHead
                      column="companyClientName"
                      currentSortColumn={currentTable.sortColumn}
                      sortDirection={currentTable.sortDirection}
                      onSort={currentTable.handleSort}
                    >
                      Cliente
                    </SortableTableHead>
                    <TableHead>Armazém</TableHead>
                    <TableHead>Doca</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentTable.filteredAndSortedData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                        Nenhum agendamento encontrado
                      </TableCell>
                    </TableRow>
                  ) : (
                    currentTable.filteredAndSortedData.map((schedule) => (
                      <TableRow key={schedule.timeSlotId}>
                        <TableCell className="font-medium">{formatDate(schedule.date)}</TableCell>
                        <TableCell>{schedule.time}</TableCell>
                        <TableCell>{schedule.companyClientName || "N/A"}</TableCell>
                        <TableCell>{schedule.warehouse || "N/A"}</TableCell>
                        <TableCell>{schedule.dock || "N/A"}</TableCell>
                        <TableCell>{getStatusBadge(schedule.calculatedStatus)}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleViewDetails(schedule)}
                            title="Visualizar"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <CancelScheduleDialog
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
        onConfirm={handleConfirmCancel}
        scheduleName={
          selectedSchedule
            ? `${selectedSchedule.distributionCenter || "N/A"} - ${formatDate(selectedSchedule.date)} ${selectedSchedule.time}`
            : ""
        }
      />

      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detalhes do Agendamento</DialogTitle>
            <DialogDescription>
              Visualização das informações do agendamento
            </DialogDescription>
          </DialogHeader>
          
          {detailsLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : selectedSchedule && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Data</Label>
                  <p className="font-medium">{formatDate(selectedSchedule.date)}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Hora</Label>
                  <p className="font-medium">{selectedSchedule.time}</p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Cliente</Label>
                  <p className="font-medium">{selectedSchedule.companyClientName || "N/A"}</p>
                  <p className="text-sm text-muted-foreground">{selectedSchedule.companyClientCnpj || "N/A"}</p>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Armazém</Label>
                  <p className="font-medium">{selectedSchedule.warehouse || "N/A"}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Doca</Label>
                  <p className="font-medium">{selectedSchedule.dock || "N/A"}</p>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label className="text-muted-foreground">Endereço</Label>
                <p className="font-medium">{selectedSchedule.address || "N/A"}</p>
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">Centro de Distribuição</Label>
                <p className="font-medium">{selectedSchedule.distributionCenter || "N/A"}</p>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label className="text-muted-foreground">Status</Label>
                <div>{getStatusBadge(getScheduleStatus(selectedSchedule))}</div>
              </div>

              {selectedSchedule.invoiceFiles && selectedSchedule.invoiceFiles.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-3">
                    <Label className="text-muted-foreground">Notas Fiscais Anexadas</Label>
                    <div className="space-y-2">
                      {selectedSchedule.invoiceFiles.map((invoice) => (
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
                  </div>
                </>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailsDialogOpen(false)}>
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MySchedules;
