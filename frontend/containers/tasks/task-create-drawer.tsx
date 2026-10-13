import { useState } from "react";
import { Plus } from "lucide-react";

import { ModalCompose } from "@/components/common/modal-compose";
import { TaskForm } from "@/components/forms/task-form";
import { Button } from "@/components/ui/button";

export const TaskCreateDrawer = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        size="sm"
        onClick={() => setOpen(true)}
        className="h-8.5 px-3.5 text-xs font-medium bg-spruce-900 hover:bg-spruce-800 text-pure-white rounded-[4px] shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
      >
        <Plus className="size-3.5" />
        Add Task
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