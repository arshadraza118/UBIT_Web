import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CalendarClock } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { cn } from '@/lib/utils';

interface Deadline {
  id: string;
  title: string;
  start: string;
  type: string;
}

const UpcomingDeadlines: React.FC<{ data: Deadline[] }> = ({ data }) => {
  const getBadgeVariant = (type: string) => {
    const t = type.toLowerCase();
    if (t === 'exam' || t === 'test') return 'destructive';
    if (t === 'assignment') return 'default';
    if (t === 'holiday') return 'outline';
    return 'secondary';
  };

  const getUrgencyClass = (date: string) => {
    const days = differenceInDays(new Date(date), new Date());
    if (days <= 2) return 'text-destructive font-bold';
    if (days <= 5) return 'text-orange-500 font-medium';
    return 'text-green-600 font-medium';
  };

  const getRemainingText = (date: string) => {
    const days = differenceInDays(new Date(date), new Date());
    if (days === 0) return 'Due today';
    if (days === 1) return 'Due tomorrow';
    return `${days} days left`;
  };

  return (
    <Card className="h-full glass-card border-primary/5">
      <CardHeader>
        <CardTitle className="text-lg font-bold">Upcoming Milestones</CardTitle>
        <CardDescription className="text-xs">Next 5 important dates</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground opacity-50">
              <CalendarClock className="h-8 w-8 mx-auto mb-2 opacity-20" />
              <p>No upcoming events</p>
            </div>
          ) : (
            data.map((deadline) => (
              <div key={deadline.id} className="flex flex-col space-y-2 rounded-xl border bg-background/50 p-3 shadow-sm hover:shadow-md transition-all border-primary/5 group">
                <div className="flex items-start justify-between">
                  <h4 className="font-bold text-xs group-hover:text-primary transition-colors leading-tight max-w-[70%]">{deadline.title}</h4>
                  <Badge variant={getBadgeVariant(deadline.type)} className="text-[9px] h-4 uppercase">
                    {deadline.type}
                  </Badge>
                </div>
                <div className="flex justify-between items-center border-t border-dashed border-primary/10 pt-2">
                  <p className="text-[10px] font-medium text-muted-foreground">{format(new Date(deadline.start), 'MMM d, h:mm a')}</p>
                  <p className={cn("text-[10px] uppercase tracking-tighter", getUrgencyClass(deadline.start))}>
                    {getRemainingText(deadline.start)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default UpcomingDeadlines;