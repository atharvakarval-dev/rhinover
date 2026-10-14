"use client";

import React, { useState } from "react";
import { Minus, X, Maximize2, FileText } from "lucide-react";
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
  title = "New Note",
  children,
  className,
}: IModalCompose) => {
  const [isMinimized, setIsMinimized] = useState(false);

  if (!isOpen) return null;

  if (isMinimized) {
    return (
      <div
        className="fixed bottom-4 right-4 z-50 w-80 cursor-pointer rounded-[8px] bg-pure-white border border-charcoal-200 shadow-xl transition-all hover:shadow-2xl animate-in slide-in-from-bottom-2"
        onClick={() => setIsMinimized(false)}
      >
        <div className="flex items-center justify-between px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <div className="size-5 rounded bg-spruce-50 text-spruce-700 flex items-center justify-center">
              <FileText className="size-3" />
            </div>
            <span className="text-xs font-semibold text-spruce-900 truncate">{title}</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsMinimized(false);
              }}
              className="size-6 rounded text-charcoal-500 hover:text-spruce-900 hover:bg-charcoal-100 flex items-center justify-center transition-colors"
              title="Expand"
            >
              <Maximize2 className="size-3" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsMinimized(false);
                onClose();
              }}
              className="size-6 rounded text-charcoal-500 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors"
              title="Close"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-[480px] max-w-[95vw] flex-col rounded-[10px] bg-pure-white border border-charcoal-200/90 shadow-2xl overflow-hidden animate-in fade-in-0 slide-in-from-bottom-3 duration-200">
      {/* Modern Refined Header */}
      <div className="flex items-center justify-between border-b border-charcoal-100 bg-pure-white px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-[4px] bg-spruce-50 text-spruce-700 flex items-center justify-center">
            <FileText className="size-3.5 text-spruce-800" />
          </div>
          <h3 className="text-xs font-semibold tracking-tight text-spruce-950">
            {title}
          </h3>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsMinimized(true)}
            className="size-6 rounded-[4px] text-charcoal-400 hover:text-spruce-900 hover:bg-charcoal-100 flex items-center justify-center transition-colors cursor-pointer"
            title="Minimize"
          >
            <Minus className="size-3.5 stroke-[2.2]" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="size-6 rounded-[4px] text-charcoal-400 hover:text-spruce-900 hover:bg-charcoal-100 flex items-center justify-center transition-colors cursor-pointer"
            title="Close"
          >
            <X className="size-3.5 stroke-[2.2]" />
          </button>
        </div>
      </div>

      {/* Body Content */}
      <div className={cn("flex flex-1 flex-col p-4 overflow-y-auto max-h-[75vh]", className)}>
        {children}
      </div>
    </div>
  );
};
