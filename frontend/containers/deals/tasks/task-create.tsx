import React, { useState } from "react";
import { Plus } from "lucide-react";

import { ModalCompose } from "@/components/common/modal-compose";
import { TaskForm } from "@/components/forms/task-form";
import { Button } from "@/components/ui/button";

interface TaskCreateProps {
  children?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const TaskCreate = ({
  children,
  open: controlledOpen,
  onOpenChange,
}: TaskCreateProps) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const setOpen = (val: boolean) => {
    if (onOpenChange) {
      onOpenChange(val);
    } else {
      setInternalOpen(val);
    }
  };

  return (
    <>
      {children ? (
        <div onClick={() => setOpen(true)} className="inline-block cursor-pointer">
          {children}
        </div>
      ) : controlledOpen === undefined ? (
        <Button
          onClick={() => setOpen(true)}
          size="sm"
          variant="outline"
          className="h-8 text-xs px-3 rounded-[6px] border-charcoal-200 bg-pure-white text-spruce-900 hover:bg-charcoal-mist font-[475] shadow-xs cursor-pointer"
        >
          <Plus className="size-3.5 mr-1" />
          Create Task
        </Button>
      ) : null}
      <ModalCompose
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Create Task"
        className="p-4"
      >
        <div className="w-full">
          <TaskForm onSuccess={() => setOpen(false)} />
        </div>
      </ModalCompose>
    </>
  );
};