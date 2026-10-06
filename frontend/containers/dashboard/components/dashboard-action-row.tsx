import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/common/text';
import { Spinner } from '@/components/ui/spinner';
import { AlertCircle, CheckCircle2, Clock, CalendarDays } from 'lucide-react';
import { DashboardAnalyticsQuery } from '@/services/dashboard/idashboard-service';
import { useTasksListApi } from '@/hooks/http-api/tasks/useTasksListApi';
import { useNurtureDueApi } from '@/hooks/http-api/nurture/useNurtureApi';
import { useStaleDealsApi } from '@/hooks/http-api/dashboard/useDashboardAnalyticsApi';
import { formatAmount } from '@/utils/currency';
import { formatDateAndTime } from '@/utils/date';
import Link from 'next/link';
import { useTaskUpdateApi } from '@/hooks/http-api/tasks/useTaskUpdateApi';
import { toast } from 'sonner';

interface DashboardActionRowProps {
  filters: DashboardAnalyticsQuery;
}

export const DashboardActionRow: React.FC<DashboardActionRowProps> = ({ filters }) => {
  const { data: staleData, isLoading: staleLoading, isError: staleError } = useStaleDealsApi(filters);
  const { data: nurtureData, isLoading: nurtureLoading, isError: nurtureError } = useNurtureDueApi({ 
    take: 10, skip: 0, 
    filter: { 
      ownerId: filters.ownerId, 
      pipelineId: filters.pipelineId 
    } 
  });
  
  const [taskTab, setTaskTab] = useState('upcoming');
  const { data: tasksData, isLoading: tasksLoading, isError: tasksError, refetch: refetchTasks } = useTasksListApi({
    take: 10,
    skip: 0,
    filter: {
      assignedTo: filters.ownerId
    }
  });

  const updateTask = useTaskUpdateApi(() => {});

  const handleCompleteTask = async (id: number) => {
    try {
      await updateTask.mutateAsync({ id, status: 'Completed' });
      toast.success('Task completed');
      refetchTasks({});
    } catch (e) {
      toast.error('Failed to complete task');
    }
  };

  const today = new Date();
  today.setHours(0,0,0,0);
  
  const activeTasks = tasksData?.tasks?.filter((t: any) => t.status !== 'Completed') || [];
  
  const overdueTasks = activeTasks.filter((t: any) => {
    const due = new Date(t.dueOn);
    due.setHours(0,0,0,0);
    return due < today;
  });
  
  const todayTasks = activeTasks.filter((t: any) => {
    const due = new Date(t.dueOn);
    due.setHours(0,0,0,0);
    return due.getTime() === today.getTime();
  });
  
  const upcomingTasks = activeTasks.filter((t: any) => {
    const due = new Date(t.dueOn);
    due.setHours(0,0,0,0);
    return due > today;
  });

  const renderTaskList = (tasks: any[], emptyMsg: string) => {
    if (tasksLoading) return <div className="flex justify-center p-4"><Spinner /></div>;
    if (tasksError) return <div className="text-destructive flex items-center p-4"><AlertCircle className="w-4 h-4 mr-2" />Failed to load tasks</div>;
    if (tasks.length === 0) return <Text color="muted" className="p-4 text-center">{emptyMsg}</Text>;

    return (
      <div className="space-y-2 mt-2">
        {tasks.map(task => (
          <div key={task.id} className="flex justify-between items-center p-2 rounded-md bg-muted/30 border border-border/50">
            <div>
              <Text weight="medium" size="sm" className={updateTask.isPending ? 'opacity-50' : ''}>{task.title}</Text>
              <Text size="xs" color="muted">{formatDateAndTime(task.dueOn)} • {task.priority}</Text>
            </div>
            <button 
              onClick={() => handleCompleteTask(task.id)}
              disabled={updateTask.isPending}
              className="text-muted-foreground hover:text-primary transition-colors p-1"
              title="Mark as completed"
            >
              <CheckCircle2 className="w-5 h-5" />
            </button>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
      {/* Tasks Widget */}
      <Card className="p-4 flex flex-col h-[350px]">
        <Text weight="medium" className="mb-4">My Tasks</Text>
        <div className="flex justify-between items-center mb-4">
          <Text weight="medium">My Tasks</Text>
          <div className="flex space-x-2">
            <button 
              onClick={() => setTaskTab('overdue')}
              className={`text-xs px-2 py-1 rounded-md ${taskTab === 'overdue' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}
            >
              Overdue ({overdueTasks.length})
            </button>
            <button 
              onClick={() => setTaskTab('today')}
              className={`text-xs px-2 py-1 rounded-md ${taskTab === 'today' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}
            >
              Today ({todayTasks.length})
            </button>
            <button 
              onClick={() => setTaskTab('upcoming')}
              className={`text-xs px-2 py-1 rounded-md ${taskTab === 'upcoming' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}
            >
              Upcoming
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto mt-2">
          {taskTab === 'overdue' && renderTaskList(overdueTasks, "No overdue tasks")}
          {taskTab === 'today' && renderTaskList(todayTasks, "No tasks due today")}
          {taskTab === 'upcoming' && renderTaskList(upcomingTasks, "No upcoming tasks")}
        </div>
      </Card>

      {/* Nurture Queue Widget */}
      <Card className="p-4 flex flex-col h-[350px]">
        <div className="flex justify-between items-center mb-4">
          <Text weight="medium">Nurture Queue</Text>
          <Link href="/dashboard/nurture-queue" className="text-xs text-primary hover:underline">View All</Link>
        </div>
        {nurtureLoading ? (
          <div className="flex-1 flex justify-center items-center"><Spinner /></div>
        ) : nurtureError ? (
          <div className="flex-1 flex items-center justify-center text-destructive"><AlertCircle className="w-4 h-4 mr-2" />Failed to load nurture queue</div>
        ) : !nurtureData?.items?.length ? (
          <div className="flex-1 flex items-center justify-center">
            <Text color="muted">No contacts due for follow-up.</Text>
          </div>
        ) : (
          <div className="space-y-2 flex-1 overflow-auto">
            {nurtureData.items.map((item: any) => (
              <div key={item.id} className="flex justify-between items-center p-2 rounded-md bg-muted/30 border border-border/50">
                <div>
                  <Link href={`/dashboard/contacts/${item.contact?.id}`} className="hover:underline">
                    <Text weight="medium" size="sm" className="text-primary">{item.contact?.firstName} {item.contact?.lastName || ''}</Text>
                  </Link>
                  <div className="flex items-center space-x-2 text-xs text-muted-foreground mt-0.5">
                    <span className="flex items-center"><Clock className="w-3 h-3 mr-1" />{item.frequencyDays} days</span>
                    <span>• {item.touchCount} touches</span>
                  </div>
                </div>
                {item.company && (
                  <Text size="xs" color="muted" className="max-w-[100px] truncate">{item.company.name}</Text>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Stale Deals Widget */}
      <Card className="p-4 flex flex-col h-[350px]">
        <div className="flex justify-between items-center mb-4">
          <Text weight="medium">Stale Deals {'>'} 30 Days</Text>
          <Link href="/dashboard/deals" className="text-xs text-primary hover:underline">View Deals</Link>
        </div>
        {staleLoading ? (
          <div className="flex-1 flex justify-center items-center"><Spinner /></div>
        ) : staleError ? (
          <div className="flex-1 flex items-center justify-center text-destructive"><AlertCircle className="w-4 h-4 mr-2" />Failed to load stale deals</div>
        ) : !staleData?.deals?.length ? (
          <div className="flex-1 flex items-center justify-center">
            <Text color="muted">No stale deals found.</Text>
          </div>
        ) : (
          <div className="space-y-2 flex-1 overflow-auto">
            {staleData.deals.map((deal) => (
              <div key={deal.id} className="flex flex-col p-2 rounded-md bg-muted/30 border border-border/50">
                <div className="flex justify-between items-start mb-1">
                  <Link href={`/dashboard/deals/${deal.id}`} className="hover:underline truncate max-w-[180px]">
                    <Text weight="medium" size="sm" className="text-primary truncate">{deal.name}</Text>
                  </Link>
                  <Text weight="medium" size="sm">{formatAmount(deal.amount || 0, deal.currency || 'USD')}</Text>
                </div>
                <div className="flex justify-between items-center">
                  <Text size="xs" color="muted">{deal.stageName || 'No Stage'} • {deal.ownerName || 'Unassigned'}</Text>
                  <span className="bg-destructive/10 text-destructive border border-destructive/20 rounded-full px-2 py-0.5 text-[10px] font-medium">{deal.daysInactive} days idle</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
