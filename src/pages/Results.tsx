
import React, { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import ResultsTable, { Semester } from '@/components/results/ResultsTable';
import CGPAChart from '@/components/results/CGPAChart';
import CGPASummary from '@/components/results/CGPASummary';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Download, Printer, GraduationCap, Loader2 } from 'lucide-react';
import { generateTranscriptPDF, generateCurrentSemesterPDF, generateSemesterPDF } from '@/utils/pdfGenerator';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api';

const Results = () => {
  const { toast } = useToast();
  const [selectedSemesterId, setSelectedSemesterId] = useState<string>("all");
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [loading, setLoading] = useState(true);

  const getGradePoint = (grade: string): number => {
    const points: Record<string, number> = {
      'A+': 4.0, 'A': 4.0, 'A-': 3.7,
      'B+': 3.3, 'B': 3.0, 'B-': 2.7,
      'C+': 2.3, 'C': 2.0, 'C-': 1.7,
      'D+': 1.3, 'D': 1.0, 'F': 0.0
    };
    return points[grade.toUpperCase()] || 0;
  };

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        const response = await api.get('/results');
        const data = response.data;

        if (data && data.grades) {
          // Group grades by semester
          const groupedBySemester: Record<string, Semester> = {};
          
          data.grades.forEach((g: any, index: number) => {
            const semName = g.semester;
            if (!groupedBySemester[semName]) {
              groupedBySemester[semName] = {
                id: semName.replace(/\s+/g, '-').toLowerCase(),
                name: semName,
                gpa: 0,
                year: parseInt(semName.split(' ').pop()) || 2025,
                courses: []
              };
            }
            
            groupedBySemester[semName].courses.push({
              id: g._id || String(index),
              code: (g.courseId?.title || 'COURSE').substring(0, 5).toUpperCase(),
              name: g.courseId?.title || 'Unknown Course',
              credits: g.credits,
              grade: g.grade,
              gradePoint: getGradePoint(g.grade)
            });
          });

          // Calculate GPA for each semester
          const semesterList = Object.values(groupedBySemester).map(sem => {
            const totalPoints = sem.courses.reduce((acc, c) => acc + (c.gradePoint * c.credits), 0);
            const totalCredits = sem.courses.reduce((acc, c) => acc + c.credits, 0);
            return {
              ...sem,
              gpa: totalCredits > 0 ? parseFloat((totalPoints / totalCredits).toFixed(2)) : 0
            };
          });

          // Sort semesters by year/name if possible
          setSemesters(semesterList);
        }
      } catch (error: any) {
        console.error("Error fetching results:", error);
        if (error.response?.status !== 404) {
          toast({
            title: "Error",
            description: "Failed to load results",
            variant: "destructive",
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [toast]);

  const handleDownloadTranscript = () => {
    try {
      generateTranscriptPDF(semesters);
      toast({
        title: "Success",
        description: "Complete transcript downloaded successfully!",
        variant: "default",
      });
    } catch (error) {
      console.error("Error generating transcript:", error);
      toast({
        title: "Download Failed",
        description: "There was an error generating your transcript.",
        variant: "destructive",
      });
    }
  };

  const handleDownloadCurrentSemester = () => {
    try {
      // If "all" is selected, download the most recent semester
      const semesterToDownload = selectedSemesterId === "all" ? 
        semesters[semesters.length - 1] : 
        semesters.find(sem => sem.id === selectedSemesterId) || semesters[semesters.length - 1];
      
      generateSemesterPDF(semesterToDownload);
      
      toast({
        title: "Success",
        description: `${semesterToDownload.name} results downloaded!`,
        variant: "default",
      });
    } catch (error) {
      console.error("Error generating semester PDF:", error);
      toast({
        title: "Download Failed",
        description: "There was an error generating your semester results.",
        variant: "destructive",
      });
    }
  };

  const handlePrintResults = () => {
    try {
      window.print();
      toast({
        title: "Print Dialog Opened",
        description: "Print your results using your browser's print function.",
        variant: "default",
      });
    } catch (error) {
      console.error("Error printing results:", error);
      toast({
        title: "Print Failed",
        description: "There was an error opening the print dialog.",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (semesters.length === 0) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-[60vh] text-center">
          <GraduationCap className="h-16 w-16 text-muted-foreground mb-4" />
          <h2 className="text-2xl font-bold">No results found</h2>
          <p className="text-muted-foreground max-w-md">
            You don't have any academic results recorded yet. Please check back once your instructors have posted your grades.
          </p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex flex-col space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Results & CGPA</h1>
          <p className="text-muted-foreground">
            View your academic performance, calculated CGPA, and teacher feedback.
          </p>
        </div>

        <CGPASummary semesters={semesters} />
        <CGPAChart semesters={semesters} />

        <Tabs 
          defaultValue="all" 
          onValueChange={(value) => setSelectedSemesterId(value)}
        >
          <TabsList>
            <TabsTrigger value="all">All Semesters</TabsTrigger>
            {semesters.map((semester) => (
              <TabsTrigger key={semester.id} value={semester.id}>
                {semester.name}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="all" className="space-y-6 pt-4">
            {semesters.map((semester) => (
              <ResultsTable key={semester.id} semester={semester} />
            ))}
          </TabsContent>

          {semesters.map((semester) => (
            <TabsContent key={semester.id} value={semester.id} className="pt-4">
              <ResultsTable semester={semester} />
            </TabsContent>
          ))}
        </Tabs>

        <Card className="p-6">
          <h3 className="text-lg font-medium mb-4">Download Options</h3>
          <div className="flex flex-wrap gap-4">
            <Button 
              onClick={handleDownloadTranscript}
              className="bg-primary hover:bg-primary/90 text-white"
            >
              <Download className="mr-2 h-4 w-4" />
              Download Complete Transcript
            </Button>
            <Button 
              onClick={handleDownloadCurrentSemester}
              variant="outline"
            >
              <Download className="mr-2 h-4 w-4" />
              Download Current Semester
            </Button>
            <Button 
              onClick={handlePrintResults}
              variant="outline"
            >
              <Printer className="mr-2 h-4 w-4" />
              Print Results
            </Button>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default Results;
