"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Minus, X, Maximize2, FileText, CheckSquare } from "lucide-react";
import { cn } from "@/lib/utils";

interface IModalCompose {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
}

export const ModalCompose = ({
  isOpen,
  onClose,
  title = "New Note",
  children,
  className,
  icon,
}: IModalCompose) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle ESC key to close
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  // Minimized state: sleek compact dock at the bottom right corner
  if (isMinimized) {
    return createPortal(
      <div
        className="fixed bottom-5 right-5 z-[100] w-80 cursor-pointer rounded-[8px] bg-pure-white border border-charcoal-200 shadow-xl transition-all hover:shadow-2xl animate-in slide-in-from-bottom-2 duration-150"
        onClick={() => setIsMinimized(false)}
      >
        <div className="flex items-center justify-between px-3.5 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="size-5 rounded bg-spruce-50 text-spruce-700 flex items-center justify-center shrink-0">
              {icon || (title.toLowerCase().includes("task") ? <CheckSquare className="size-3" /> : <FileText className="size-3" />)}
            </div>
            <span className="text-xs font-semibold text-spruce-900 truncate">{title}</span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsMinimized(false);
              }}
              className="size-6 rounded text-charcoal-500 hover:text-spruce-900 hover:bg-charcoal-100 flex items-center justify-center transition-colors cursor-pointer"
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
              className="size-6 rounded text-charcoal-500 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
              title="Close"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </div>
      </div>,
      document.body
    );
  }

  // Normal state: executive centered modal with soft backdrop
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-charcoal-950/45 backdrop-blur-[2px] animate-in fade-in-0 duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="relative w-full max-w-[560px] max-h-[90vh] flex flex-col rounded-[12px] bg-pure-white border border-charcoal-200/90 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modern Refined Header */}
        <div className="flex items-center justify-between border-b border-charcoal-100 bg-pure-white px-5 py-3.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="size-7 rounded-[5px] bg-spruce-50 text-spruce-700 flex items-center justify-center border border-spruce-100 shrink-0">
              {icon || (title.toLowerCase().includes("task") ? <CheckSquare className="size-4 text-spruce-800" /> : <FileText className="size-4 text-spruce-800" />)}
            </div>
            <h3 className="text-sm font-semibold tracking-tight text-spruce-950 truncate">
              {title}
            </h3>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setIsMinimized(true)}
              className="size-7 rounded-[4px] text-charcoal-400 hover:text-spruce-900 hover:bg-charcoal-100 flex items-center justify-center transition-colors cursor-pointer"
              title="Minimize to dock"
            >
              <Minus className="size-4 stroke-[2]" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="size-7 rounded-[4px] text-charcoal-400 hover:text-spruce-900 hover:bg-charcoal-100 flex items-center justify-center transition-colors cursor-pointer"
              title="Close"
            >
              <X className="size-4 stroke-[2]" />
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className={cn("flex flex-1 flex-col p-5 overflow-y-auto max-h-[calc(90vh-130px)]", className)}>
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
};
