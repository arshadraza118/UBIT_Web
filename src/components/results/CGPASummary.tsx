
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Semester } from "./ResultsTable";

interface CGPASummaryProps {
  semesters: Semester[];
}

const CGPASummary: React.FC<CGPASummaryProps> = ({ semesters }) => {
  // Calculate total credits
  const totalCredits = semesters.reduce(
    (acc, semester) =>
      acc + semester.courses.reduce((sum, course) => sum + course.credits, 0),
    0
  );

  // Calculate overall CGPA
  const totalGradePoints = semesters.reduce(
    (acc, semester) =>
      acc +
      semester.courses.reduce(
        (sum, course) => sum + course.gradePoint * course.credits,
        0
      ),
    0
  );

  const cgpa = totalGradePoints / totalCredits;

  // Count grades
  const gradeDistribution = semesters.reduce(
    (acc, semester) => {
      semester.courses.forEach((course) => {
        const grade = course.grade[0]; // Get first letter of grade (A, B, C, etc.)
        acc[grade] = (acc[grade] || 0) + 1;
      });
      return acc;
    },
    {} as Record<string, number>
  );

  const getCGPAStatus = (cgpa: number) => {
    if (cgpa >= 3.7) return { text: "Excellent", color: "text-green-600" };
    if (cgpa >= 3.3) return { text: "Very Good", color: "text-blue-600" };
    if (cgpa >= 2.7) return { text: "Good", color: "text-yellow-600" };
    if (cgpa >= 2.0) return { text: "Satisfactory", color: "text-orange-600" };
    return { text: "Needs Improvement", color: "text-red-600" };
  };

  const status = getCGPAStatus(cgpa);

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-col md:flex-row justify-between">
          <div className="mb-6 md:mb-0">
            <div className="text-sm text-muted-foreground">Current CGPA</div>
            <div className="flex items-baseline">
              <div className="text-4xl font-bold">{cgpa.toFixed(2)}</div>
              <div className={`ml-2 text-sm font-medium ${status.color}`}>
                {status.text}
              </div>
            </div>
            <div className="mt-2 text-sm text-muted-foreground">
              Total Credits: {totalCredits}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">
                {gradeDistribution["A"] || 0}
              </div>
              <div className="text-sm text-muted-foreground">A Grades</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">
                {gradeDistribution["B"] || 0}
              </div>
              <div className="text-sm text-muted-foreground">B Grades</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600">
                {gradeDistribution["C"] || 0}
              </div>
              <div className="text-sm text-muted-foreground">C Grades</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CGPASummary;
