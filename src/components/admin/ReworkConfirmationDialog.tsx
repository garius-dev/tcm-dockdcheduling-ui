import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertTriangle } from "lucide-react";

interface ReworkConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function ReworkConfirmationDialog({
  open,
  onOpenChange,
  onConfirm,
}: ReworkConfirmationDialogProps) {
  const [inputValue, setInputValue] = useState("");
  const CONFIRMATION_TEXT = "VOLTAR PROCESSO";
  const isValid = inputValue.trim().toUpperCase() === CONFIRMATION_TEXT;

  const handleConfirm = () => {
    if (isValid) {
      onConfirm();
      setInputValue("");
      onOpenChange(false);
    }
  };

  const handleCancel = () => {
    setInputValue("");
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Confirmar Retrabalho
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-4">
            <p>
              Esta ação irá <strong>resetar o processo</strong> deste agendamento,
              permitindo que ele seja processado novamente desde o início (check-in).
            </p>
            <p className="text-destructive font-semibold">
              ⚠️ Todos os timestamps (check-in e check-out) serão removidos.
            </p>
            <div className="space-y-2 pt-2">
              <Label htmlFor="confirmation-input">
                Para confirmar, digite: <strong>{CONFIRMATION_TEXT}</strong>
              </Label>
              <Input
                id="confirmation-input"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Digite aqui..."
                className="font-mono"
              />
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleCancel}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={!isValid}
            className="bg-purple-600 hover:bg-purple-700"
          >
            Confirmar Retrabalho
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
