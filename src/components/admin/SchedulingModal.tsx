import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LicensePlateInput } from "@/components/ui/license-plate-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, Clock, Truck, User, Hash } from "lucide-react";

interface SchedulingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (data: { vehicleType: string; licensePlate: string; driverName: string }) => void;
  timeSlot: { time: string; dock: string } | null;
}

const SchedulingModal = ({ open, onOpenChange, onConfirm, timeSlot }: SchedulingModalProps) => {
  const [vehicleType, setVehicleType] = useState("");
  const [licensePlate, setLicensePlate] = useState("");
  const [driverName, setDriverName] = useState("");

  const vehicleTypes = [
    "Caminhão",
    "Carreta",
    "Bitrem",
    "Van",
    "Utilitário"
  ];

  const handleSubmit = () => {
    if (!vehicleType || !licensePlate || !driverName) {
      return;
    }

    onConfirm({
      vehicleType,
      licensePlate: licensePlate.toUpperCase(),
      driverName
    });

    // Limpar formulário
    setVehicleType("");
    setLicensePlate("");
    setDriverName("");
  };

  const handleClose = (open: boolean) => {
    if (!open) {
      // Limpar formulário ao fechar
      setVehicleType("");
      setLicensePlate("");
      setDriverName("");
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Novo Agendamento
          </DialogTitle>
          <DialogDescription>
            {timeSlot && (
              <span>
                Agendamento para {timeSlot.dock} às {timeSlot.time}
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Informações do slot */}
          {timeSlot && (
            <div className="bg-muted/30 p-3 rounded-lg space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4" />
                <span className="font-medium">Horário:</span>
                <span>{timeSlot.time}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4" />
                <span className="font-medium">Doca:</span>
                <span>{timeSlot.dock}</span>
              </div>
            </div>
          )}

          {/* Tipo de Veículo */}
          <div className="space-y-2">
            <Label htmlFor="vehicle-type" className="flex items-center gap-2">
              <Truck className="h-4 w-4" />
              Tipo de Veículo
            </Label>
            <Select value={vehicleType} onValueChange={setVehicleType}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo de veículo" />
              </SelectTrigger>
              <SelectContent className="bg-background border border-border z-50">
                {vehicleTypes.map(type => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Placa do Veículo */}
          <div className="space-y-2">
            <Label htmlFor="license-plate" className="flex items-center gap-2">
              <Hash className="h-4 w-4" />
              Placa do Veículo
            </Label>
            <LicensePlateInput
              id="license-plate"
              value={licensePlate}
              onChange={setLicensePlate}
            />
          </div>

          {/* Nome do Motorista */}
          <div className="space-y-2">
            <Label htmlFor="driver-name" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Nome do Motorista
            </Label>
            <Input
              id="driver-name"
              placeholder="Nome completo do motorista"
              value={driverName}
              onChange={(e) => setDriverName(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleClose(false)}>
            Cancelar
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={!vehicleType || !licensePlate || !driverName}
          >
            Confirmar Agendamento
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SchedulingModal;