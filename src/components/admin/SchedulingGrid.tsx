import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Warehouse, Calendar } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import SchedulingModal from "./SchedulingModal";
import EditSchedulingModal from "./EditSchedulingModal";

// ============================================
// 📦 TYPESCRIPT INTERFACES (API Models)
// ============================================
// NOTA: Este componente usa apenas mock data local para demonstração
// Quando integrado à API, deverá usar os endpoints de time slots disponíveis

interface TimeSlot {
  time: string;
  dock: string;
  status: 'available' | 'occupied' | 'scheduled';
  licensePlate?: string;
  driverName?: string;
  vehicleType?: string;
}

interface SchedulingGridProps {
  selectedDate: Date;
}

const SchedulingGrid = ({ selectedDate }: SchedulingGridProps) => {
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<{ time: string; dock: string } | null>(null);
  const [editingSlot, setEditingSlot] = useState<TimeSlot | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Gerar horários de 06:00 às 18:00 em intervalos de 30 minutos
  const generateTimeSlots = () => {
    const times: string[] = [];
    for (let hour = 6; hour <= 18; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        if (hour === 18 && minute > 0) break; // Para às 18:00
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        times.push(timeString);
      }
    }
    return times;
  };

  // Docas disponíveis (mock data)
  const docks = ['Doca 1', 'Doca 2', 'Doca 3', 'Doca 4', 'Doca 5', 'Doca 6', 'Doca 7', 'Doca 8', 'Doca 9'];
  const times = generateTimeSlots();

  // Inicializar slots com dados mock
  useEffect(() => {
    const slots: TimeSlot[] = [];
    
    times.forEach(time => {
      docks.forEach(dock => {
        // Simular alguns slots ocupados e agendados
        let status: 'available' | 'occupied' | 'scheduled' = 'available';
        let licensePlate: string | undefined;
        let driverName: string | undefined;
        let vehicleType: string | undefined;

        // Mock data para demonstração
        if (Math.random() < 0.15) { // 15% ocupados
          status = 'occupied';
        } else if (Math.random() < 0.1) { // 10% agendados pelo usuário
          status = 'scheduled';
          licensePlate = `ABC-${Math.floor(Math.random() * 9000) + 1000}`;
          driverName = `Motorista ${Math.floor(Math.random() * 100)}`;
          vehicleType = ['Caminhão', 'Carreta', 'Bitrem'][Math.floor(Math.random() * 3)];
        }

        slots.push({
          time,
          dock,
          status,
          licensePlate,
          driverName,
          vehicleType
        });
      });
    });

    setTimeSlots(slots);
  }, [selectedDate]);

  const handleSlotClick = (slot: TimeSlot) => {
    if (slot.status === 'available') {
      setSelectedSlot({ time: slot.time, dock: slot.dock });
      setIsModalOpen(true);
    } else if (slot.status === 'scheduled') {
      setEditingSlot(slot);
      setIsEditModalOpen(true);
    }
  };

  const handleSchedule = (data: { vehicleType: string; licensePlate: string; driverName: string }) => {
    if (!selectedSlot) return;

    setTimeSlots(prev => prev.map(slot => 
      slot.time === selectedSlot.time && slot.dock === selectedSlot.dock
        ? { 
            ...slot, 
            status: 'scheduled' as const,
            licensePlate: data.licensePlate,
            driverName: data.driverName,
            vehicleType: data.vehicleType
          }
        : slot
    ));

    setSelectedSlot(null);
    setIsModalOpen(false);
  };

  const handleEdit = (data: { vehicleType: string; licensePlate: string; driverName: string }) => {
    if (!editingSlot) return;

    setTimeSlots(prev => prev.map(slot => 
      slot.time === editingSlot.time && slot.dock === editingSlot.dock
        ? { 
            ...slot,
            licensePlate: data.licensePlate,
            driverName: data.driverName,
            vehicleType: data.vehicleType
          }
        : slot
    ));

    setEditingSlot(null);
    setIsEditModalOpen(false);
  };

  const handleDelete = () => {
    if (!editingSlot) return;

    setTimeSlots(prev => prev.map(slot => 
      slot.time === editingSlot.time && slot.dock === editingSlot.dock
        ? { 
            ...slot,
            status: 'available' as const,
            licensePlate: undefined,
            driverName: undefined,
            vehicleType: undefined
          }
        : slot
    ));

    setEditingSlot(null);
    setIsEditModalOpen(false);
  };

  const getSlotStyle = (status: TimeSlot['status']) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 hover:bg-green-200 border-green-300 text-green-800 cursor-pointer';
      case 'occupied':
        return 'bg-red-100 border-red-300 text-red-800 cursor-not-allowed';
      case 'scheduled':
        return 'bg-blue-100 hover:bg-blue-200 border-blue-300 text-blue-800 cursor-pointer';
      default:
        return '';
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Perfil de Agendamento - {format(selectedDate, "PPP", { locale: ptBR })}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Legenda */}
          <div className="flex flex-wrap gap-4 mb-6 p-4 bg-muted/30 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div>
              <span className="text-sm">Livre</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-100 border border-red-300 rounded"></div>
              <span className="text-sm">Ocupado</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-100 border border-blue-300 rounded"></div>
              <span className="text-sm">Seus Agendamentos</span>
            </div>
          </div>

          {/* Grid de Horários */}
          <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
            <div className={`grid gap-2 relative`} style={{ 
              gridTemplateColumns: `100px repeat(${docks.length}, 1fr)`,
              minWidth: `${100 + docks.length * 120}px` 
            }}>
              {/* Header com horários - Sticky top e left */}
              <div className="sticky top-0 left-0 z-20 font-semibold text-center p-2 bg-background border-b border-r -m-1 pt-3 pl-3">Horário</div>
              {docks.map(dock => (
                <div key={dock} className="sticky top-0 z-10 font-semibold text-center p-2 bg-background border-b -mt-1 pt-3">
                  <div className="flex items-center justify-center gap-1">
                    <Warehouse className="h-4 w-4" />
                    {dock}
                  </div>
                </div>
              ))}

              {/* Slots de horário */}
              {times.map(time => (
                <>
                  <div key={`time-${time}`} className="sticky left-0 z-10 flex items-center justify-center p-2 bg-background font-medium border-r -ml-1 pl-3">
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {time}
                    </div>
                  </div>
                  {docks.map(dock => {
                    const slot = timeSlots.find(s => s.time === time && s.dock === dock);
                    if (!slot) return <div key={`${time}-${dock}`} className="p-2"></div>;

                    return (
                      <div
                        key={`${time}-${dock}`}
                        className={cn(
                          "p-3 border-2 rounded-lg transition-colors h-[60px] w-full flex flex-col justify-center items-center text-center",
                          getSlotStyle(slot.status)
                        )}
                        onClick={() => handleSlotClick(slot)}
                      >
                        {slot.status === 'available' && (
                          <span className="font-medium text-xs">LIVRE</span>
                        )}
                        {slot.status === 'occupied' && (
                          <span className="font-medium text-xs">OCUPADO</span>
                        )}
                        {slot.status === 'scheduled' && (
                          <div className="space-y-1">
                            <Badge variant="secondary" className="text-xs px-2 py-0">
                              {slot.licensePlate}
                            </Badge>
                            <div className="text-xs opacity-80">
                              {slot.vehicleType}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modal de Agendamento */}
      <SchedulingModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onConfirm={handleSchedule}
        timeSlot={selectedSlot}
      />

      {/* Modal de Edição */}
      <EditSchedulingModal
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        onEdit={handleEdit}
        onDelete={handleDelete}
        appointment={editingSlot}
      />
    </>
  );
};

export default SchedulingGrid;