import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Megaphone } from 'lucide-react';
import { format } from 'date-fns';

interface Announcement {
  _id: string;
  title: string;
  content: string;
  createdAt: string;
  author: {
    name: string;
    role: string;
  };
  category: 'course' | 'department' | 'event';
}

const RecentAnnouncements: React.FC<{ data: Announcement[] }> = ({ data }) => {
  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'course':
        return <Badge variant="default" className="text-[9px] h-4">Course</Badge>;
      case 'department':
        return <Badge variant="outline" className="text-[9px] h-4">Dept</Badge>;
      case 'event':
        return <Badge variant="secondary" className="text-[9px] h-4">Event</Badge>;
      default:
        return <Badge variant="outline" className="text-[9px] h-4">{category}</Badge>;
    }
  };

  return (
    <Card className="h-full glass-card border-primary/5">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-bold">News & Notices</CardTitle>
        <Megaphone className="h-4 w-4 text-primary opacity-50" />
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.length === 0 ? (
            <div className="col-span-full text-center py-10 text-muted-foreground opacity-50">
              <p>No recent announcements</p>
            </div>
          ) : (
            data.map((announcement) => (
              <div key={announcement._id} className="rounded-xl border bg-background/40 p-4 shadow-sm hover:bg-background/60 transition-all border-primary/5">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-bold text-sm leading-tight flex items-center gap-2">
                    {announcement.title}
                    {new Date(announcement.createdAt).getTime() > new Date().getTime() - 86400000 && (
                      <span className="inline-flex h-1.5 w-1.5 rounded-full bg-primary animate-pulse shadow-glow"></span>
                    )}
                  </h4>
                  {getCategoryBadge(announcement.category)}
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
                  {announcement.content}
                </p>
                <div className="flex justify-between items-center border-t pt-2 border-primary/5">
                  <span className="text-[10px] font-bold text-primary/80">
                    {announcement.author?.name || 'Admin'}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-medium">
                    {format(new Date(announcement.createdAt), 'MMM d, yyyy')}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default RecentAnnouncements;