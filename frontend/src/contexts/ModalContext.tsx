import React, { createContext, useContext, useState, ReactNode, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

interface ModalContextType {
  isAnyModalOpen: boolean;
  setModalOpen: (isOpen: boolean, modalId?: string) => void;
  resetModals: () => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export const useModal = () => {
  const context = useContext(ModalContext);
  if (context === undefined) {
    throw new Error('useModal must be used within a ModalProvider');
  }
  return context;
};

interface ModalProviderProps {
  children: ReactNode;
}

// Componente interno que usa useLocation
function ModalProviderInner({ children }: { children: ReactNode }) {
  const [isAnyModalOpen, setIsAnyModalOpen] = useState(false);
  const location = useLocation();
  const openModalsRef = useRef<Set<string>>(new Set());
  const modalIdCounterRef = useRef(0);

  // Resetar modais quando a rota mudar
  useEffect(() => {
    openModalsRef.current.clear();
    setIsAnyModalOpen(false);
  }, [location.pathname]);

  const setModalOpen = (isOpen: boolean, modalId?: string) => {
    // Gerar ID único se não fornecido
    const id = modalId || `modal-${modalIdCounterRef.current++}`;
    
    if (isOpen) {
      openModalsRef.current.add(id);
    } else {
      openModalsRef.current.delete(id);
    }
    
    // Atualizar estado baseado no tamanho do Set
    const hasOpenModals = openModalsRef.current.size > 0;
    setIsAnyModalOpen(hasOpenModals);
  };

  const resetModals = () => {
    openModalsRef.current.clear();
    setIsAnyModalOpen(false);
  };

  return (
    <ModalContext.Provider value={{ isAnyModalOpen, setModalOpen, resetModals }}>
      {children}
    </ModalContext.Provider>
  );
}

export const ModalProvider: React.FC<ModalProviderProps> = ({ children }) => {
  return <ModalProviderInner>{children}</ModalProviderInner>;
};

