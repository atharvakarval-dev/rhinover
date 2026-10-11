import React from 'react';
import { LucideIcon, Inbox, FileText, CheckSquare, Mail, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface NoDataProps {
  message: string;
  description?: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
  className?: string;
}

export const NoData = ({
  message,
  description,
  icon: CustomIcon,
  action,
  className,
}: NoDataProps) => {
  let IconComponent = CustomIcon || Inbox;
  let autoDescription = description;

  const lowerMsg = message.toLowerCase();
  if (!CustomIcon) {
    if (lowerMsg.includes('note')) {
      IconComponent = FileText;
      if (!description) {
        autoDescription = 'No notes recorded yet. Capture key insights, meeting takeaways, and internal updates.';
      }
    } else if (lowerMsg.includes('task')) {
      IconComponent = CheckSquare;
      if (!description) {
        autoDescription = 'No tasks assigned yet. Drive sales momentum by creating actionable to-dos with due dates.';
      }
    } else if (lowerMsg.includes('email')) {
      IconComponent = Mail;
      if (!description) {
        autoDescription = 'No email correspondence logged. Connect with stakeholders and track email history.';
      }
    } else if (lowerMsg.includes('activit')) {
      IconComponent = Sparkles;
      if (!description) {
        autoDescription = 'No activity logged yet. Meetings, calls, and updates will appear in this timeline.';
      }
    }
  }

  return (
    <div
      className={cn(
        "w-full rounded-[6px] border border-dashed border-charcoal-200/90 bg-pure-white/70 py-10 px-6 sm:py-12 sm:px-8 text-center transition-all",
        className
      )}
    >
      <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-cream-warm border border-charcoal-100 text-spruce-600 mb-3 shadow-xs">
        <IconComponent className="size-5 text-spruce-700" />
      </div>
      <h3 className="text-sm font-medium text-spruce-950 tracking-tight mb-1">
        {message}
      </h3>
      {autoDescription && (
        <p className="text-xs text-spruce-mist max-w-sm mx-auto leading-relaxed">
          {autoDescription}
        </p>
      )}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
};