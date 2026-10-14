import { ModalCompose } from "@/components/common/modal-compose";
import { TaskForm } from "@/components/forms/task-form";

interface TaskUpdatProps {
  id: number;
  onUpdateSuccess: () => void;
}

export const TaskUpdateDrawer = (props: TaskUpdatProps) => {
  return (
    <ModalCompose
      isOpen={!!props.id}
      onClose={props.onUpdateSuccess}
      title='Update Task'
      className="p-4"
    >
      <div className="w-full">
        <TaskForm id={props.id} onSuccess={props.onUpdateSuccess} />
      </div>
    </ModalCompose>
  )
}
