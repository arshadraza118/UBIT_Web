import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { BookOpen } from 'lucide-react';

interface CourseProgressData {
  _id: string;
  title: string;
  progress: number;
  completed: number;
  total: number;
}

const CourseProgress: React.FC<{ data: CourseProgressData[], role: string }> = ({ data, role }) => {
  if (role === 'admin') return null;

  return (
    <Card className="h-full glass-card border-primary/5">
      <CardHeader>
        <CardTitle className="text-lg font-bold">{role === 'student' ? 'Your Progress' : 'Class Progress Overview'}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {data.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground opacity-50">
              <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-20" />
              <p>No active courses found</p>
            </div>
          ) : (
            data.map((course) => (
              <div key={course._id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-sm truncate max-w-[200px]">{course.title}</h4>
                  <div className="text-[10px] font-bold text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                    {course.completed} / {course.total} tasks
                  </div>
                </div>
                <Progress value={course.progress} className="h-1.5 shadow-inner" />
                <div className="flex justify-between text-[10px] font-medium text-muted-foreground">
                  <span>{course.progress}% completed</span>
                  {course.progress < 100 && (
                    <span className="italic">{100 - course.progress}% to go</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default CourseProgress;