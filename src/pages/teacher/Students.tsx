import React, { useEffect, useState } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { FileText, Mail, Search, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import api from "@/lib/api";
import { toast } from "sonner";
import GradeStudentDialog from "@/components/teacher/GradeStudentDialog";

interface Student {
  _id: string;
  name: string;
  email: string;
  role: string;
  courses?: string[];
  performance?: any;
}

interface Course {
  _id: string;
  title: string;
  id?: string;
}

const TeacherStudents = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("all");
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        console.log("Fetching users and courses...");
        
        let usersRes;
        try {
          usersRes = await api.get("/users");
        } catch (err: any) {
          console.error("Error fetching users:", err);
          if (err.response?.status !== 403) {
             toast.error("Failed to load users: " + (err.response?.data?.message || err.message));
          }
          usersRes = { data: [] };
        }

        let coursesRes;
        try {
          coursesRes = await api.get("/courses");
        } catch (err: any) {
          console.error("Error fetching courses:", err);
          toast.error("Failed to load courses: " + (err.response?.data?.message || err.message));
          coursesRes = { data: [] };
        }
        
        // Filter only students from users
        const studentList = usersRes.data.filter((u: any) => u.role === "student").map((u: any) => ({
          ...u,
          // Try to find which courses this student is in
          enrolledCourses: coursesRes.data.filter((c: any) => 
            c.students && (c.students.includes(u._id) || c.students.some((s: any) => (s._id || s) === u._id))
          )
        }));
        console.log("Students found:", studentList.length);
        console.log("Students data:", studentList);
        setStudents(studentList);
        setCourses(coursesRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);
  
  // Filter students based on search query and selected course
  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student._id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCourse = selectedCourse === "all" || 
      (student as any).enrolledCourses?.some((c: any) => c._id === selectedCourse);
    
    return matchesSearch && matchesCourse;
  });
  
  // Mock performance stats if they don't exist in DB
  const getPerformanceStats = (student: any) => {
    if (student.performance && student.performance[selectedCourse]) {
      return student.performance[selectedCourse];
    }
    
    // Return dummy data for UI consistency if real data isn't available
    return {
      grade: "N/A",
      attendance: 0,
      assignmentsCompleted: 0,
      totalAssignments: 0,
      participationScore: 0
    };
  };
  
  const getGradeBadgeColor = (grade: string) => {
    if (grade.startsWith('A')) return "bg-green-100 text-green-800 border-green-200";
    if (grade.startsWith('B')) return "bg-blue-100 text-blue-800 border-blue-200";
    if (grade.startsWith('C')) return "bg-yellow-100 text-yellow-800 border-yellow-200";
    if (grade === "N/A") return "bg-gray-100 text-gray-800 border-gray-200";
    return "bg-red-100 text-red-800 border-red-200";
  };
  
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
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

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Student Management</h1>
            <p className="text-muted-foreground">View and manage students in your courses</p>
          </div>
          <Button>
            <FileText className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search students..."
              className="w-full pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center w-full sm:w-auto">
            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
              <SelectTrigger className="w-[250px]">
                <SelectValue placeholder="Select course" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Courses</SelectItem>
                {courses.map(course => (
                  <SelectItem key={course._id} value={course._id}>
                    {course.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
              <div>
                <CardTitle>Students</CardTitle>
                <CardDescription>
                  {selectedCourse === "all" 
                    ? "All students across your courses" 
                    : `Students in ${courses.find(c => c._id === selectedCourse)?.title}`}
                </CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">
                  {filteredStudents.length} {filteredStudents.length === 1 ? 'student' : 'students'}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Courses</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Attendance</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      No students found matching your criteria.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredStudents.map((student: any) => {
                    const performance = getPerformanceStats(student);
                    
                    return (
                      <TableRow key={student._id}>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src="" />
                              <AvatarFallback>{getInitials(student.name)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{student.name}</p>
                              <p className="text-xs text-muted-foreground font-mono">{student.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {student.enrolledCourses && student.enrolledCourses.length > 0 ? (
                              student.enrolledCourses.map((c: any) => (
                                <Badge key={c._id} variant="secondary" className="text-[10px]">
                                  {c.title}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-xs text-muted-foreground">Not Enrolled</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getGradeBadgeColor(performance.grade)}>
                            {performance.grade}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <div className="w-full max-w-[100px]">
                              <Progress value={performance.attendance || 0} className="h-2" />
                            </div>
                            <span className="text-sm">{Math.round(performance.attendance || 0)}%</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button size="sm" variant="ghost">
                            <Mail className="h-4 w-4" />
                            <span className="sr-only">Email</span>
                          </Button>
                          <GradeStudentDialog 
                            studentId={student._id} 
                            studentName={student.name}
                            courses={student.enrolledCourses || []}
                            onGradePosted={() => {}} 
                          />
                          <Button size="sm" variant="outline">Performance</Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default TeacherStudents;