
import { Spinner } from "@/components/ui/spinner";
import { useDealTasks } from "@/hooks/containers/deals/useDealTasks";

import { DealTaskCard } from "./deal-task-card"
import { TaskCreate } from "./task-create";
import { NoData } from "../components/no-data";

const filters: any = [
  {
    label: 'Created between',
    type: 'daterange',
    name: 'created_between',
    props: {
      placeholder: 'Selected created date range'
    }
  },
];

const TasksTab = () => {
  const { data, isLoading, handleTaskRemove, tasks } = useDealTasks();

  return (
    <>
      <div className="flex justify-end mb-4">
        <div className="mr-2">
          <TaskCreate />
        </div>
      </div>
      {!isLoading && data?.tasks.length === 0 ? <NoData message="Tasks not Available" /> : null}
      {tasks?.map((task) => (
        <DealTaskCard
          onRemove={(id: number) => handleTaskRemove({ id })}
          key={task.id}
          task={task}
        />
      ))}
      {isLoading && <Spinner variant="center" />}
    </>
  )
}

export default TasksTab;