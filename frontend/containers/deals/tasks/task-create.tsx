import { useState } from "react";

import { ModalCompose } from "@/components/common/modal-compose";
import { TaskForm } from "@/components/forms/task-form";
import { Button } from '@/components/ui/button';

interface TaskCreateProps {
  children?: React.ReactNode;
}

export const TaskCreate = ({ children }: TaskCreateProps) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      {children ? (
        <div onClick={() => setOpen(true)} className="inline-block cursor-pointer">
          {children}
        </div>
      ) : (
        <Button onClick={() => setOpen(true)} variant="outline">
          Create Task
        </Button>
      )}
      <ModalCompose
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Create Task"
        className="px-0"
      >
        <div className="min-w-150">
          <TaskForm onSuccess={() => setOpen(false)} />
        </div>
      </ModalCompose>
    </>
  );
};