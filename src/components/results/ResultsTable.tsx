import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface Course {
  id: string;
  code: string;
  name: string;
  credits: number;
  grade: string;
  gradePoint: number;
  teacherComments?: string;
}

export interface Semester {
  id: string;
  name: string;
  gpa: number;
  courses: Course[];
  year: number;
}

interface ResultsTableProps {
  semester: Semester;
}

const ResultsTable: React.FC<ResultsTableProps> = ({ semester }) => {
  const getGradeColor = (grade: string) => {
    const g = grade.toUpperCase();
    if (g.startsWith('A')) return 'bg-green-500/10 text-green-600 border-green-500/20';
    if (g.startsWith('B')) return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
    if (g.startsWith('C')) return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20';
    if (g.startsWith('D')) return 'bg-orange-500/10 text-orange-600 border-orange-500/20';
    if (g === 'F') return 'bg-red-500/10 text-red-600 border-red-500/20';
    return 'bg-muted text-muted-foreground';
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border glass overflow-hidden shadow-lg mb-8"
    >
      <div className="bg-primary/5 p-4 border-b">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold text-primary">{semester.name}</h3>
            <p className="text-xs text-muted-foreground">{semester.year}</p>
          </div>
          <div className="flex items-center space-x-3">
            <Badge variant="outline" className="bg-background/50 font-bold px-3 py-1 text-sm border-primary/20">
              GPA: {semester.gpa.toFixed(2)}
            </Badge>
          </div>
        </div>
      </div>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent border-b">
            <TableHead className="w-[100px] font-bold">Code</TableHead>
            <TableHead className="font-bold">Course Name</TableHead>
            <TableHead className="text-center w-[80px] font-bold">Credits</TableHead>
            <TableHead className="text-center w-[80px] font-bold">Grade</TableHead>
            <TableHead className="text-center w-[100px] font-bold">Points</TableHead>
            <TableHead className="w-[250px] font-bold">Feedback</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {semester.courses.map((course, idx) => (
            <motion.tr 
              key={course.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="group transition-colors hover:bg-primary/5"
            >
              <TableCell className="font-mono text-xs">{course.code}</TableCell>
              <TableCell className="font-medium">{course.name}</TableCell>
              <TableCell className="text-center">{course.credits}</TableCell>
              <TableCell className="text-center">
                <Badge variant="outline" className={cn("font-bold", getGradeColor(course.grade))}>
                  {course.grade}
                </Badge>
              </TableCell>
              <TableCell className="text-center font-bold text-primary">{course.gradePoint.toFixed(1)}</TableCell>
              <TableCell className="text-xs text-muted-foreground italic">
                {course.teacherComments || "No specific feedback recorded."}
              </TableCell>
            </motion.tr>
          ))}
        </TableBody>
      </Table>
    </motion.div>
  );
};

export default ResultsTable;