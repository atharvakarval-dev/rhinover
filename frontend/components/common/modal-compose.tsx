import { useState } from "react";

import { Text } from "@/components/common/text";
import { cn } from "@/lib/utils";

interface IModalCompose {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const ModalCompose = ({
  isOpen,
  onClose,
  title = "New Message",
  children,
  className
}: IModalCompose) => {
  const [isMinimized, setIsMinimized] = useState(false);

  if (!isOpen) {return null;}

  if (isMinimized) {
    return (
      <div
        className="fixed bottom-4 right-4 w-100 z-50 cursor-pointer rounded-t bg-primary text-white shadow-lg"
        onClick={() => setIsMinimized(false)}
      >
        <div className="flex items-center justify-between px-3 py-2">
          <span className="text-sm font-medium">{title}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsMinimized(false);
              onClose();
            }}
            className="text-primary-foreground hover:text-primary-foreground/90"
          >
            ✕
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex min-w-[420px] flex-col rounded bg-white shadow-2xl">
      <div className="flex items-center justify-between rounded-t bg-primary px-3 py-2 text-white">
        <Text color="primaryForeground">{title}</Text>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMinimized(true)}
            className="hover:text-gray-300"
            title="Minimize"
          >
            —
          </button>
          <button
            onClick={onClose}
            className="hover:text-gray-300"
            title="Close"
          >
            ✕
          </button>
        </div>
      </div>

      <div className={cn("flex flex-1 flex-col p-3 overflow-auto", className)}>
        {children}
      </div>

    </div>
  );
}
