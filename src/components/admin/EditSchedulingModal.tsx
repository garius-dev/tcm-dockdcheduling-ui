import { useState, useEffect } from "react";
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
import { DeleteConfirmationDialog } from "@/components/ui/delete-confirmation-dialog";
import { Edit, Trash2, Calendar, Clock, Truck, User, Hash } from "lucide-react";

interface TimeSlot {
  time: string;
  dock: string;
  status: 'available' | 'occupied' | 'scheduled' | 'overdue';
  licensePlate?: string;
  driverName?: string;
  vehicleType?: string;
}

interface EditSchedulingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (data: { vehicleType: string; licensePlate: string; driverName: string }) => void;
  onDelete: () => void;
  appointment: TimeSlot | null;
}

const EditSchedulingModal = ({ 
  open, 
  onOpenChange, 
  onEdit, 
  onDelete, 
  appointment 
}: EditSchedulingModalProps) => {
  const [vehicleType, setVehicleType] = useState("");
  const [licensePlate, setLicensePlate] = useState("");
  const [driverName, setDriverName] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const vehicleTypes = [
    "Caminhão",
    "Carreta",
    "Bitrem",
    "Van",
    "Utilitário"
  ];

  // Preencher campos quando o appointment mudar
  useEffect(() => {
    if (appointment) {
      setVehicleType(appointment.vehicleType || "");
      setLicensePlate(appointment.licensePlate || "");
      setDriverName(appointment.driverName || "");
    }
  }, [appointment]);

  const handleEdit = () => {
    if (!vehicleType || !licensePlate || !driverName) {
      return;
    }

    onEdit({
      vehicleType,
      licensePlate: licensePlate.toUpperCase(),
      driverName
    });
  };

  const handleDelete = () => {
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    onDelete();
    setShowDeleteDialog(false);
  };

  const handleClose = (open: boolean) => {
    if (!open) {
      // Resetar campos ao fechar
      setVehicleType("");
      setLicensePlate("");
      setDriverName("");
      setShowDeleteDialog(false);
    }
    onOpenChange(open);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5" />
              Editar Agendamento
            </DialogTitle>
            <DialogDescription>
              {appointment && (
                <span>
                  Agendamento na {appointment.dock} às {appointment.time}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Informações do slot */}
            {appointment && (
              <div className="bg-muted/30 p-3 rounded-lg space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4" />
                  <span className="font-medium">Horário:</span>
                  <span>{appointment.time}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4" />
                  <span className="font-medium">Doca:</span>
                  <span>{appointment.dock}</span>
                </div>
              </div>
            )}

            {/* Tipo de Veículo */}
            <div className="space-y-2">
              <Label htmlFor="edit-vehicle-type" className="flex items-center gap-2">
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
              <Label htmlFor="edit-license-plate" className="flex items-center gap-2">
                <Hash className="h-4 w-4" />
                Placa do Veículo
              </Label>
              <LicensePlateInput
                id="edit-license-plate"
                value={licensePlate}
                onChange={setLicensePlate}
              />
            </div>

            {/* Nome do Motorista */}
            <div className="space-y-2">
              <Label htmlFor="edit-driver-name" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Nome do Motorista
              </Label>
              <Input
                id="edit-driver-name"
                placeholder="Nome completo do motorista"
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter className="flex gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => handleClose(false)}>
              Cancelar
            </Button>
            <div className="flex gap-2">
              <Button 
                variant="destructive" 
                onClick={handleDelete}
                className="flex items-center gap-2"
              >
                <Trash2 className="h-4 w-4" />
                Excluir
              </Button>
              <Button 
                onClick={handleEdit}
                disabled={!vehicleType || !licensePlate || !driverName}
                className="flex items-center gap-2"
              >
                <Edit className="h-4 w-4" />
                Salvar
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de confirmação de exclusão */}
      <DeleteConfirmationDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
        title="Confirmar exclusão do agendamento"
        description="Esta ação não pode ser desfeita. O horário ficará disponível novamente."
        itemName={appointment ? `${appointment.dock} às ${appointment.time}` : ""}
      />
    </>
  );
};

export default EditSchedulingModal;