import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, CheckCircle, Clock, Users, GraduationCap, FileCheck, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

const StatCard: React.FC<StatCardProps> = ({ title, value, description, icon, trend }) => {
  return (
    <motion.div whileHover={{ y: -5, scale: 1.02 }} transition={{ type: "spring", stiffness: 300 }}>
      <Card className="glass-card overflow-hidden relative border-primary/10 shadow-lg">
        <div className="absolute top-0 left-0 w-1 h-full bg-primary/40" />
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{title}</CardTitle>
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">{icon}</div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{value}</div>
          {description && <p className="text-[10px] text-muted-foreground mt-1">{description}</p>}
          {trend && (
            <div className="mt-2 flex items-center text-xs">
              <span className={cn("px-1.5 py-0.5 rounded-full flex items-center font-bold", trend.isPositive ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600')}>
                {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
              </span>
              <span className="ml-1 text-muted-foreground">vs month</span>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

const DashboardStats: React.FC<{ data: any[] }> = ({ data }) => {
  const getIcon = (title: string) => {
    const t = title.toLowerCase();
    if (t.includes('course')) return <BookOpen className="h-4 w-4" />;
    if (t.includes('gpa') || t.includes('health')) return <CheckCircle className="h-4 w-4" />;
    if (t.includes('pending') || t.includes('grading')) return <Clock className="h-4 w-4" />;
    if (t.includes('attendance')) return <Calendar className="h-4 w-4" />;
    if (t.includes('student')) return <Users className="h-4 w-4" />;
    if (t.includes('faculty')) return <GraduationCap className="h-4 w-4" />;
    return <FileCheck className="h-4 w-4" />;
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {data.map((stat, index) => (
        <StatCard key={index} {...stat} icon={getIcon(stat.title)} />
      ))}
    </div>
  );
};

export default DashboardStats;