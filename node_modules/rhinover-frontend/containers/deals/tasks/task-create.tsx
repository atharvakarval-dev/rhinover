import { useState } from "react";

import { ModalCompose } from "@/components/common/modal-compose";
import { TaskForm } from "@/components/forms/task-form";
import { Button } from '@/components/ui/button';

export const TaskCreate = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true) } variant="outline" >
        Create Task
      </Button>
        <ModalCompose
          isOpen={open}
          onClose={() => setOpen(false)}
          title='Create Task'
          className="px-0"
        >
          <div className="min-w-150">
            <TaskForm onSuccess={() => setOpen(false)} />
          </div>
        </ModalCompose>
    </>
  )
}