"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

/* ── Types ──────────────────────────────────────────────── */

interface ModalOptions {
  /** Whether clicking backdrop/pressing Esc closes the modal */
  closeable?: boolean;
  /** Max-width class e.g. "max-w-lg" — default is "max-w-[610px]" */
  maxWidth?: string;
}

interface ModalContextType {
  showModal: (component: ReactNode, options?: ModalOptions) => void;
  closeModal: () => void;
  isCloseable: boolean;
}

/* ── Context ────────────────────────────────────────────── */

const ModalContext = createContext<ModalContextType | undefined>(undefined);

/* ── Provider ───────────────────────────────────────────── */

export function ModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [component, setComponent] = useState<ReactNode>(null);
  const [options, setOptions] = useState<ModalOptions>({
    closeable: true,
    maxWidth: "max-w-[610px]",
  });

  const showModal = useCallback((node: ReactNode, opts: ModalOptions = {}) => {
    setComponent(node);
    setOptions({ closeable: true, maxWidth: "max-w-[610px]", ...opts });
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    // Small delay to let exit animation finish before clearing component
    setTimeout(() => setComponent(null), 300);
  }, []);

  const handleOpenChange = (open: boolean) => {
    if (!open && options.closeable !== false) closeModal();
  };

  return (
    <ModalContext.Provider
      value={{
        showModal,
        closeModal,
        isCloseable: options.closeable !== false,
      }}
    >
      {children}
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent
          showClose={options.closeable !== false}
          className={`${options.maxWidth ?? "max-w-155"} rounded-2xl p-0 overflow-hidden`}
          onInteractOutside={(e) => {
            if (options.closeable === false) e.preventDefault();
          }}
          onEscapeKeyDown={(e) => {
            if (options.closeable === false) e.preventDefault();
          }}
        >
          {component}
        </DialogContent>
      </Dialog>
    </ModalContext.Provider>
  );
}

/* ── Hook ───────────────────────────────────────────────── */

export function useModal() {
  const ctx = useContext(ModalContext);
  if (!ctx) throw new Error("useModal must be used within <ModalProvider>");
  return ctx;
}
