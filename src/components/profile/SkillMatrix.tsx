import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain } from 'lucide-react';

interface SkillMatrixProps {
  data: {
    subject: string;
    A: number;
    fullMark: number;
  }[];
}

const SkillMatrix: React.FC<SkillMatrixProps> = ({ data }) => {
  return (
    <Card className="tech-card overflow-hidden">
      <CardHeader className="bg-primary/5 border-b border-primary/10">
        <CardTitle className="text-sm uppercase tracking-[0.2em] flex items-center gap-2">
          <Brain className="h-4 w-4 text-primary" />
          Neural_Skill_Matrix
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
              <PolarGrid stroke="rgba(14,165,233,0.2)" />
              <PolarAngleAxis 
                dataKey="subject" 
                tick={{ fill: 'rgba(14,165,233,0.7)', fontSize: 10, fontWeight: 'bold' }} 
              />
              <PolarRadiusAxis 
                angle={30} 
                domain={[0, 100]} 
                tick={false} 
                axisLine={false}
              />
              <Radar
                name="Skills"
                dataKey="A"
                stroke="#0ea5e9"
                fill="#0ea5e9"
                fillOpacity={0.3}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {data.map((skill) => (
            <div key={skill.subject} className="text-center p-2 rounded-lg bg-primary/5 border border-primary/10">
              <p className="text-[8px] uppercase text-muted-foreground font-bold">{skill.subject}</p>
              <p className="text-sm font-black text-primary">{skill.A}%</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default SkillMatrix;
