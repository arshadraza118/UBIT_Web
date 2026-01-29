import React, { useState, useEffect } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar as CalendarIcon, CheckCircle, Save, UserCheck, XCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import api from "@/lib/api";

interface Student {
  _id: string;
  name: string;
  email: string;
}

interface Course {
  _id: string;
  title: string;
}

const TeacherAttendance = () => {
  const { toast } = useToast();
  const [date, setDate] = useState<Date>(new Date());
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [attendanceData, setAttendanceData] = useState<Record<string, Record<string, string>>>({});
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [usersRes, coursesRes] = await Promise.all([
          api.get("/users"),
          api.get("/courses")
        ]);
        
        const allStudents = usersRes.data.filter((u: any) => u.role === "student");
        const allCourses = coursesRes.data;
        
        setCourses(allCourses);
        
        // Initial student list for first course
        if (allCourses.length > 0) {
          const firstCourseId = allCourses[0]._id;
          setSelectedCourse(firstCourseId);
          
          const enrolledStudents = allStudents.filter((s: any) => 
            allCourses[0].students?.some((es: any) => (es._id || es) === s._id)
          );
          setStudents(enrolledStudents);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        toast({
          title: "Error",
          description: "Failed to load students and courses",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Update students when course changes
  useEffect(() => {
    if (selectedCourse && courses.length > 0) {
      const course = courses.find(c => c._id === selectedCourse);
      if (course) {
        api.get("/users").then(res => {
          const allStudents = res.data.filter((u: any) => u.role === "student");
          const enrolledStudents = allStudents.filter((s: any) => 
            course.students?.some((es: any) => (es._id || es) === s._id)
          );
          setStudents(enrolledStudents);
        });
      }
    }
  }, [selectedCourse, courses]);
  
  const dateString = format(date, "yyyy-MM-dd");
  
  const fetchAttendance = async (courseId: string, targetDate: Date) => {
    try {
      const dateStr = format(targetDate, "yyyy-MM-dd");
      const response = await api.get(`/attendance/${courseId}/${dateStr}`);
      
      if (response.data && response.data.records) {
        const newRecords: Record<string, string> = {};
        response.data.records.forEach((r: any) => {
          newRecords[r.studentId] = r.status;
        });
        setAttendanceData(prev => ({
          ...prev,
          [dateStr]: newRecords
        }));
      }
    } catch (error) {
      console.error("Error fetching attendance records:", error);
    }
  };

  useEffect(() => {
    if (selectedCourse) {
      fetchAttendance(selectedCourse, date);
    }
  }, [selectedCourse, date]);

  const markAttendance = (studentId: string, status: "present" | "absent" | "late") => {
    setAttendanceData(prev => ({
      ...prev,
      [dateString]: {
        ...(prev[dateString] || {}),
        [studentId]: status
      }
    }));
  };
  
  const saveAttendance = async () => {
    try {
      const currentRecords = attendanceData[dateString] || {};
      const recordsArray = Object.entries(currentRecords).map(([studentId, status]) => ({
        studentId,
        status
      }));

      await api.post('/attendance', {
        courseId: selectedCourse,
        date: dateString,
        records: recordsArray
      });

      toast({
        title: "Attendance Saved",
        description: `Successfully recorded attendance for ${format(date, "PPP")}.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save attendance.",
        variant: "destructive"
      });
    }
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
            <h1 className="text-3xl font-bold tracking-tight">Attendance Management</h1>
            <p className="text-muted-foreground">Mark and review student attendance</p>
          </div>
          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-[240px] justify-start text-left font-normal">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(date, "PPP")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(newDate) => newDate && setDate(newDate)}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <Select value={selectedCourse} onValueChange={setSelectedCourse}>
            <SelectTrigger className="w-[260px]">
              <SelectValue placeholder="Select course" />
            </SelectTrigger>
            <SelectContent>
              {courses.map(course => (
                <SelectItem key={course._id} value={course._id}>
                  {course.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div>
              <CardTitle>Today's Attendance</CardTitle>
              <CardDescription>
                {format(date, "EEEE, MMMM do, yyyy")} • {courses.find(c => c._id === selectedCourse)?.title || "Select a course"}
              </CardDescription>
            </div>
            <Button onClick={saveAttendance} disabled={!selectedCourse}>
              <Save className="mr-2 h-4 w-4" />
              Save Attendance
            </Button>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="mark" className="w-full">
              <TabsList className="mb-4 w-full sm:w-auto">
                <TabsTrigger value="mark">Mark Attendance</TabsTrigger>
                <TabsTrigger value="stats">Attendance Stats</TabsTrigger>
              </TabsList>
              
              <TabsContent value="mark" className="space-y-4">
                {students.length === 0 ? (
                  <div className="text-center py-8">
                    <p>No students found in the system.</p>
                  </div>
                ) : (
                  students.map(student => (
                    <div 
                      key={student._id} 
                      className="flex items-center justify-between p-3 border rounded-md bg-card"
                    >
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src="" />
                          <AvatarFallback>{getInitials(student.name)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{student.name}</p>
                          <p className="text-xs text-muted-foreground font-mono">{student._id.substring(0, 8)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button 
                          size="sm" 
                          variant={attendanceData[dateString]?.[student._id] === "present" ? "default" : "outline"}
                          className={attendanceData[dateString]?.[student._id] === "present" ? "bg-green-600 hover:bg-green-700 text-white" : ""}
                          onClick={() => markAttendance(student._id, "present")}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Present
                        </Button>
                        <Button 
                          size="sm" 
                          variant={attendanceData[dateString]?.[student._id] === "late" ? "default" : "outline"}
                          className={attendanceData[dateString]?.[student._id] === "late" ? "bg-yellow-600 hover:bg-yellow-700 text-white" : ""}
                          onClick={() => markAttendance(student._id, "late")}
                        >
                          <UserCheck className="h-4 w-4 mr-1" />
                          Late
                        </Button>
                        <Button 
                          size="sm" 
                          variant={attendanceData[dateString]?.[student._id] === "absent" ? "default" : "outline"}
                          className={attendanceData[dateString]?.[student._id] === "absent" ? "bg-red-600 hover:bg-red-700 text-white" : ""}
                          onClick={() => markAttendance(student._id, "absent")}
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Absent
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </TabsContent>
              
              <TabsContent value="stats">
                <div className="text-center py-10 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground">Attendance statistics are currently unavailable for this course.</p>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default TeacherAttendance;