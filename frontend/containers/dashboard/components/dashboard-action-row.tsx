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
      <div className="space-y-3">
        {tasks.map((task: any) => (
          <div key={task.id} className="flex justify-between items-center p-3 rounded-lg border border-border/40 bg-card hover:border-primary/30 hover:shadow-sm transition-all group">
            <div>
              <Text weight="semibold" size="sm" className={`text-foreground group-hover:text-primary transition-colors ${updateTask.isPending ? 'opacity-50' : ''}`}>{task.title}</Text>
              <div className="flex items-center space-x-2 text-[11px] text-muted-foreground mt-1">
                <span className="flex items-center"><CalendarDays className="w-3 h-3 mr-1" />{formatDateAndTime(task.dueOn)}</span>
                <span className="bg-muted/50 px-1.5 py-0.5 rounded border border-border/30">{task.priority}</span>
              </div>
            </div>
            <button 
              onClick={() => handleCompleteTask(task.id)}
              disabled={updateTask.isPending}
              className="text-muted-foreground hover:text-success transition-colors p-1.5 rounded-full hover:bg-success/10"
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
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
      {/* Tasks Widget */}
      <Card className="p-0 flex flex-col h-[380px] border-border/40 shadow-sm overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-border/40 bg-muted/10">
          <Text weight="semibold" className="text-foreground">My Tasks</Text>
          <div className="flex space-x-1 bg-muted/50 p-1 rounded-md border border-border/30">
            <button 
              onClick={() => setTaskTab('overdue')}
              className={`text-[11px] font-medium px-2.5 py-1 rounded-sm transition-colors ${taskTab === 'overdue' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Overdue <span className={`ml-1 ${overdueTasks.length > 0 ? 'text-destructive' : ''}`}>({overdueTasks.length})</span>
            </button>
            <button 
              onClick={() => setTaskTab('today')}
              className={`text-[11px] font-medium px-2.5 py-1 rounded-sm transition-colors ${taskTab === 'today' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Today <span className={`ml-1 ${todayTasks.length > 0 ? 'text-primary' : ''}`}>({todayTasks.length})</span>
            </button>
            <button 
              onClick={() => setTaskTab('upcoming')}
              className={`text-[11px] font-medium px-2.5 py-1 rounded-sm transition-colors ${taskTab === 'upcoming' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Upcoming ({upcomingTasks.length})
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto p-4 bg-card/50">
          {taskTab === 'overdue' && renderTaskList(overdueTasks, "No overdue tasks")}
          {taskTab === 'today' && renderTaskList(todayTasks, "No tasks due today")}
          {taskTab === 'upcoming' && renderTaskList(upcomingTasks, "No upcoming tasks")}
        </div>
      </Card>

      {/* Nurture Queue Widget */}
      <Card className="p-0 flex flex-col h-[380px] border-border/40 shadow-sm overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-border/40 bg-muted/10">
          <Text weight="semibold" className="text-foreground">Nurture Queue</Text>
          <Link href="/nurture-queue" className="text-[11px] font-medium text-primary hover:text-primary/80 transition-colors bg-primary/10 px-2 py-1 rounded-md">View All</Link>
        </div>
        <div className="flex-1 overflow-auto p-4 bg-card/50">
          {nurtureLoading ? (
            <div className="h-full flex justify-center items-center"><Spinner /></div>
          ) : nurtureError ? (
            <div className="h-full flex items-center justify-center text-destructive"><AlertCircle className="w-5 h-5 mr-2" />Failed to load nurture queue</div>
          ) : !nurtureData?.items?.length ? (
            <div className="h-full flex items-center justify-center">
              <Text color="muted" size="sm">No contacts due for follow-up.</Text>
            </div>
          ) : (
            <div className="space-y-3">
              {nurtureData.items.map((item: any) => (
                <div key={item.id} className="flex justify-between items-center p-3 rounded-lg border border-border/40 bg-card hover:border-primary/30 hover:shadow-sm transition-all group">
                  <div>
                    <Link href={`/contacts/${item.contact?.id}`} className="hover:underline">
                      <Text weight="semibold" size="sm" className="text-foreground group-hover:text-primary transition-colors">{item.contact?.firstName} {item.contact?.lastName || ''}</Text>
                    </Link>
                    <div className="flex items-center space-x-3 text-[11px] text-muted-foreground mt-1">
                      <span className="flex items-center"><Clock className="w-3 h-3 mr-1" />{item.frequencyDays} days</span>
                      <span className="flex items-center"><CalendarDays className="w-3 h-3 mr-1" />{item.touchCount} touches</span>
                    </div>
                  </div>
                  {item.company && (
                    <div className="bg-muted/50 px-2 py-1 rounded text-[11px] text-muted-foreground max-w-[100px] truncate border border-border/30">
                      {item.company.name}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* Stale Deals Widget */}
      <Card className="p-0 flex flex-col h-[380px] border-border/40 shadow-sm overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-border/40 bg-muted/10">
          <div className="flex items-center space-x-2">
            <Text weight="semibold" className="text-foreground">Stale Deals</Text>
            <span className="bg-destructive/10 text-destructive text-[10px] font-bold px-1.5 py-0.5 rounded-sm uppercase tracking-wider">{'>'} 30 Days</span>
          </div>
          <Link href="/deals" className="text-[11px] font-medium text-primary hover:text-primary/80 transition-colors bg-primary/10 px-2 py-1 rounded-md">View Deals</Link>
        </div>
        <div className="flex-1 overflow-auto p-4 bg-card/50">
          {staleLoading ? (
            <div className="h-full flex justify-center items-center"><Spinner /></div>
          ) : staleError ? (
            <div className="h-full flex items-center justify-center text-destructive"><AlertCircle className="w-5 h-5 mr-2" />Failed to load stale deals</div>
          ) : !staleData?.deals?.length ? (
            <div className="h-full flex items-center justify-center">
              <Text color="muted" size="sm">No stale deals found.</Text>
            </div>
          ) : (
            <div className="space-y-3">
              {staleData.deals.map((deal) => (
                <div key={deal.id} className="flex flex-col p-3 rounded-lg border border-border/40 bg-card hover:border-destructive/30 hover:shadow-sm transition-all group">
                  <div className="flex justify-between items-start mb-1.5">
                    <Link href={`/deals/${deal.id}`} className="hover:underline truncate max-w-[180px]">
                      <Text weight="semibold" size="sm" className="text-foreground group-hover:text-primary transition-colors truncate">{deal.name}</Text>
                    </Link>
                    <Text weight="bold" size="sm" className="text-foreground">{formatAmount(deal.amount || 0, deal.currency || 'USD')}</Text>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <Text size="xs" color="muted" className="truncate max-w-[150px]">{deal.stageName || 'No Stage'} • {deal.ownerName || 'Unassigned'}</Text>
                    <div className="flex items-center text-destructive text-[11px] font-medium bg-destructive/5 px-2 py-0.5 rounded border border-destructive/10">
                      <Clock className="w-3 h-3 mr-1" />
                      {deal.daysInactive}d idle
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
