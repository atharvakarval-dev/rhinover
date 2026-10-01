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
      title='Create Task'
      className="px-0"
    >
      <div className="min-w-150">
        <TaskForm id={props.id} onSuccess={props.onUpdateSuccess} />
      </div>
    </ModalCompose>
  )
}
