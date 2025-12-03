import { toast } from 'sonner';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastOptions {
  duration?: number;
  description?: string;
}

/**
 * Hook para exibir toasts no sistema
 * 
 * @example
 * const { showToast } = useToast();
 * showToast.success('Operação realizada com sucesso!');
 * showToast.error('Erro ao processar solicitação');
 */
export function useToast() {
  const showToast = {
    success: (message: string, options?: ToastOptions) => {
      toast.success(message, {
        description: options?.description,
        duration: options?.duration || 4000,
      });
    },
    error: (message: string, options?: ToastOptions) => {
      toast.error(message, {
        description: options?.description,
        duration: options?.duration || 5000,
      });
    },
    info: (message: string, options?: ToastOptions) => {
      toast.info(message, {
        description: options?.description,
        duration: options?.duration || 4000,
      });
    },
    warning: (message: string, options?: ToastOptions) => {
      toast.warning(message, {
        description: options?.description,
        duration: options?.duration || 4000,
      });
    },
  };

  return { showToast };
}


