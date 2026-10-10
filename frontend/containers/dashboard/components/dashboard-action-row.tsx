import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/common/text';
import { Spinner } from '@/components/ui/spinner';
import { AlertCircle, CheckCircle2, Clock, CalendarDays, CheckCheck } from 'lucide-react';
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
    if (tasksLoading) return <div className="flex justify-center p-6"><Spinner /></div>;
    if (tasksError) return <div className="text-zest-700 flex items-center p-4 text-xs"><AlertCircle className="size-4 mr-2" />Failed to load tasks</div>;
    if (tasks.length === 0) return <Text color="muted" className="p-6 text-center text-xs font-[475]">{emptyMsg}</Text>;

    return (
      <div className="space-y-2.5">
        {tasks.map((task: any) => (
          <div key={task.id} className="flex justify-between items-center p-3 rounded-[2px] border border-charcoal-100 bg-pure-white hover:border-spruce-700/30 transition-all group">
            <div className="min-w-0 flex-1 pr-3">
              <span className={`block text-sm font-[475] text-spruce-900 group-hover:text-spruce-700 truncate ${updateTask.isPending ? 'opacity-50' : ''}`}>
                {task.title}
              </span>
              <div className="flex items-center gap-2 text-[11px] text-spruce-mist mt-1 font-[475]">
                <span className="flex items-center"><CalendarDays className="size-3 mr-1" />{formatDateAndTime(task.dueOn)}</span>
                <span className="bg-charcoal-mist px-1.5 py-0.5 rounded-[2px] border border-charcoal-100 text-[10px]">{task.priority}</span>
              </div>
            </div>
            <button 
              onClick={() => handleCompleteTask(task.id)}
              disabled={updateTask.isPending}
              className="text-spruce-mist hover:text-emerald-700 transition-colors p-1.5 rounded-full hover:bg-emerald-50 cursor-pointer"
              title="Mark as completed"
            >
              <CheckCircle2 className="size-4" />
            </button>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
      {/* Tasks Widget */}
      <Card className="p-0 flex flex-col h-[380px] rounded-[2px] border border-charcoal-100 bg-pure-white shadow-none overflow-hidden">
        <div className="flex justify-between items-center px-4 py-3 border-b border-charcoal-100 bg-charcoal-mist/40">
          <span className="font-[475] text-sm text-spruce-900">Immediate Tasks</span>
          <div className="flex space-x-1 bg-pure-white p-0.5 rounded-full border border-charcoal-100">
            <button 
              onClick={() => setTaskTab('overdue')}
              className={`text-[11px] font-[475] px-2.5 py-0.5 rounded-full transition-colors cursor-pointer ${taskTab === 'overdue' ? 'bg-[#0b363b] text-pure-white' : 'text-spruce-mist hover:text-spruce-900'}`}
            >
              Overdue <span className={`ml-0.5 ${overdueTasks.length > 0 && taskTab !== 'overdue' ? 'text-zest-700 font-medium' : ''}`}>({overdueTasks.length})</span>
            </button>
            <button 
              onClick={() => setTaskTab('today')}
              className={`text-[11px] font-[475] px-2.5 py-0.5 rounded-full transition-colors cursor-pointer ${taskTab === 'today' ? 'bg-[#0b363b] text-pure-white' : 'text-spruce-mist hover:text-spruce-900'}`}
            >
              Today ({todayTasks.length})
            </button>
            <button 
              onClick={() => setTaskTab('upcoming')}
              className={`text-[11px] font-[475] px-2.5 py-0.5 rounded-full transition-colors cursor-pointer ${taskTab === 'upcoming' ? 'bg-[#0b363b] text-pure-white' : 'text-spruce-mist hover:text-spruce-900'}`}
            >
              Upcoming ({upcomingTasks.length})
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto p-4 bg-pure-white">
          {taskTab === 'overdue' && renderTaskList(overdueTasks, "No overdue tasks")}
          {taskTab === 'today' && renderTaskList(todayTasks, "No tasks due today")}
          {taskTab === 'upcoming' && renderTaskList(upcomingTasks, "No upcoming tasks")}
        </div>
      </Card>

      {/* Nurture Queue Widget */}
      <Card className="p-0 flex flex-col h-[380px] rounded-[2px] border border-charcoal-100 bg-pure-white shadow-none overflow-hidden">
        <div className="flex justify-between items-center px-4 py-3 border-b border-charcoal-100 bg-charcoal-mist/40">
          <span className="font-[475] text-sm text-spruce-900">Cadence Queue</span>
          <Link href="/nurture-queue" className="text-[11px] font-[475] text-[#0b363b] hover:text-[#032125] hover:underline underline-offset-4 bg-wave-frost/60 px-2.5 py-0.5 rounded-full border border-wave-frost">
            View All &rarr;
          </Link>
        </div>
        <div className="flex-1 overflow-auto p-4 bg-pure-white">
          {nurtureLoading ? (
            <div className="h-full flex justify-center items-center"><Spinner /></div>
          ) : nurtureError ? (
            <div className="h-full flex items-center justify-center text-zest-700 text-xs"><AlertCircle className="size-4 mr-2" />Failed to load nurture queue</div>
          ) : !nurtureData?.items?.length ? (
            <div className="h-full flex items-center justify-center">
              <Text color="muted" size="sm" className="font-[475]">No contacts due for follow-up.</Text>
            </div>
          ) : (
            <div className="space-y-2.5">
              {nurtureData.items.map((item: any) => (
                <div key={item.id} className="flex justify-between items-center p-3 rounded-[2px] border border-charcoal-100 bg-pure-white hover:border-spruce-700/30 transition-all group">
                  <div className="min-w-0 flex-1 pr-2">
                    <Link href={`/contacts/${item.contact?.id}`} className="hover:underline">
                      <span className="block text-sm font-[475] text-spruce-900 group-hover:text-spruce-700 truncate">
                        {item.contact?.firstName} {item.contact?.lastName || ''}
                      </span>
                    </Link>
                    <div className="flex items-center gap-3 text-[11px] text-spruce-mist mt-1 font-[475]">
                      <span className="flex items-center"><Clock className="size-3 mr-1" />{item.frequencyDays}d cycle</span>
                      <span className="flex items-center"><CalendarDays className="size-3 mr-1" />{item.touchCount} touches</span>
                    </div>
                  </div>
                  {item.company && (
                    <div className="bg-charcoal-mist px-2 py-0.5 rounded-[2px] text-[10px] text-spruce-mist max-w-[120px] truncate border border-charcoal-100">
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
      <Card className="p-0 flex flex-col h-[380px] rounded-[2px] border border-charcoal-100 bg-pure-white shadow-none overflow-hidden">
        <div className="flex justify-between items-center px-4 py-3 border-b border-charcoal-100 bg-charcoal-mist/40">
          <div className="flex items-center gap-2">
            <span className="font-[475] text-sm text-spruce-900">Stale Deals</span>
            <span className="bg-zest-blush text-zest-700 text-[10px] font-medium px-2 py-0.5 rounded-full border border-zest-700/20">{'>'} 30 Days</span>
          </div>
          <Link href="/deals" className="text-[11px] font-[475] text-[#0b363b] hover:text-[#032125] hover:underline underline-offset-4 bg-charcoal-mist px-2.5 py-0.5 rounded-full border border-charcoal-100">
            Pipeline &rarr;
          </Link>
        </div>
        <div className="flex-1 overflow-auto p-4 bg-pure-white">
          {staleLoading ? (
            <div className="h-full flex justify-center items-center"><Spinner /></div>
          ) : staleError ? (
            <div className="h-full flex items-center justify-center text-zest-700 text-xs"><AlertCircle className="size-4 mr-2" />Failed to load stale deals</div>
          ) : !staleData?.deals?.length ? (
            <div className="h-full flex items-center justify-center">
              <Text color="muted" size="sm" className="font-[475]">All deals active within standard window.</Text>
            </div>
          ) : (
            <div className="space-y-2.5">
              {staleData.deals.map((deal) => (
                <div key={deal.id} className="flex flex-col p-3 rounded-[2px] border border-charcoal-100 bg-pure-white hover:border-zest-700/40 transition-all group">
                  <div className="flex justify-between items-start mb-1">
                    <Link href={`/deals/${deal.id}`} className="hover:underline truncate max-w-[170px]">
                      <span className="text-sm font-[475] text-spruce-900 group-hover:text-spruce-700 truncate block">
                        {deal.name}
                      </span>
                    </Link>
                    <span className="text-sm font-[475] text-spruce-900">
                      {formatAmount(deal.amount || 0, deal.currency || 'USD')}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-spruce-mist font-[475] mt-1">
                    <span className="truncate max-w-[160px] text-[11px]">
                      {deal.stageName || 'Pipeline'} • {deal.ownerName || 'Unassigned'}
                    </span>
                    <span className="inline-flex items-center text-zest-700 text-[10px] font-medium bg-zest-blush px-1.5 py-0.5 rounded-[2px] border border-zest-700/20">
                      <Clock className="size-2.5 mr-1" />
                      {deal.daysInactive}d idle
                    </span>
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
