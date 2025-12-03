import React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './alert-dialog';
import { AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';
import './ConfirmationModal.css';

export interface ConfirmationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'default' | 'destructive';
  onConfirm: () => void | Promise<void>;
  isLoading?: boolean;
}

/**
 * Componente de modal de confirmação reutilizável
 * 
 * @example
 * const [showConfirm, setShowConfirm] = useState(false);
 * 
 * <ConfirmationModal
 *   open={showConfirm}
 *   onOpenChange={setShowConfirm}
 *   title="Confirmar exclusão"
 *   description="Tem certeza que deseja excluir este item? Esta ação não pode ser desfeita."
 *   confirmText="Excluir"
 *   cancelText="Cancelar"
 *   variant="destructive"
 *   onConfirm={handleDelete}
 * />
 */
export function ConfirmationModal({
  open,
  onOpenChange,
  title,
  description,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'default',
  onConfirm,
  isLoading = false,
}: ConfirmationModalProps) {
  const handleConfirm = async () => {
    try {
      await onConfirm();
      onOpenChange(false);
    } catch (error) {
      // Erro será tratado pelo componente que chama
      console.error('Erro na confirmação:', error);
    }
  };

  const Icon = variant === 'destructive' ? AlertTriangle : CheckCircle2;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className={`confirmation-modal-content ${variant === 'destructive' ? 'destructive' : ''}`}>
        <AlertDialogHeader className="confirmation-modal-header">
          <div className="confirmation-modal-icon">
            <Icon />
          </div>
          <AlertDialogTitle className="confirmation-modal-title">{title}</AlertDialogTitle>
          <AlertDialogDescription className="confirmation-modal-description">{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="confirmation-modal-footer">
          <AlertDialogCancel asChild>
            <button
              className="confirmation-modal-button confirmation-modal-button-cancel"
              disabled={isLoading}
              onClick={() => onOpenChange(false)}
            >
              {cancelText}
            </button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <button
              className={`confirmation-modal-button ${
                variant === 'destructive' 
                  ? 'confirmation-modal-button-destructive' 
                  : 'confirmation-modal-button-confirm'
              }`}
              disabled={isLoading}
              onClick={handleConfirm}
            >
              {isLoading ? (
                <>
                  <div className="confirmation-modal-spinner" />
                  Processando...
                </>
              ) : (
                confirmText
              )}
            </button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

