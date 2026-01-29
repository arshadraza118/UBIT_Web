
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Semester } from './ResultsTable';

interface CGPAChartProps {
  semesters: Semester[];
}

const CGPAChart: React.FC<CGPAChartProps> = ({ semesters }) => {
  // Calculate cumulative GPA for each semester
  const cumulativeData = semesters.reduce((acc: { name: string; gpa: number; cgpa: number }[], semester, index) => {
    const totalCreditPoints = acc.length > 0 ? 
      acc[index - 1].cgpa * index + semester.gpa : 
      semester.gpa;
    
    const cgpa = totalCreditPoints / (index + 1);
    
    acc.push({
      name: semester.name,
      gpa: semester.gpa,
      cgpa: parseFloat(cgpa.toFixed(2)),
    });
    
    return acc;
  }, []);

  // Find min and max values for Y-axis
  const minGPA = Math.min(...cumulativeData.map(d => Math.min(d.gpa, d.cgpa)));
  const maxGPA = Math.max(...cumulativeData.map(d => Math.max(d.gpa, d.cgpa)));
  const yDomain = [Math.max(0, Math.floor(minGPA) - 0.5), Math.min(4.0, Math.ceil(maxGPA) + 0.5)];

  return (
    <Card>
      <CardHeader>
        <CardTitle>CGPA Progression</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart
            data={cumulativeData}
            margin={{
              top: 5,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" />
            <YAxis domain={yDomain} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="gpa"
              name="Semester GPA"
              stroke="#8884d8"
              activeDot={{ r: 8 }}
            />
            <Line
              type="monotone"
              dataKey="cgpa"
              name="Cumulative GPA"
              stroke="#82ca9d"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default CGPAChart;
