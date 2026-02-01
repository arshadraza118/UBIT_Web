import React, { useEffect, useState } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { BookOpen, FileText, Plus, Users, Loader2 } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import EnrollStudentsDialog from "@/components/admin/EnrollStudentsDialog";
import CreateCourseDialog from "@/components/admin/CreateCourseDialog";
import { useRole } from "@/contexts/RoleContext";
import { useAuth } from "@/contexts/AuthContext";

interface Course {
  _id: string;
  title: string;
  description: string;
  semester?: string;
  students: string[];
  assignments: string[];
  status?: string;
  teacher?: {
    _id: string;
    name: string;
    email: string;
  };
  nextDeadline?: {
    title: string;
    date: string;
  };
}

const TeacherCourses = () => {
  const { role } = useRole();
  const { userId } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const courseTabs = ["Current", "Past", "All"];
  
  const fetchCourses = async () => {
    try {
      setLoading(true);
      console.log("Fetching courses for role:", role, "and userId:", userId);
      const response = await api.get("/courses");
      
      const data = Array.isArray(response.data) ? response.data : [];
      console.log("API Response (all courses):", data);
      
      let filteredCourses = data;
      if (role === 'teacher') {
        filteredCourses = data.filter((c: any) => {
          const courseTeacherId = c.teacher?._id || c.teacher;
          return courseTeacherId === userId;
        });
        console.log("Filtered courses for teacher:", filteredCourses);
      }
      
      setCourses(filteredCourses);
      console.log("Courses state updated:", filteredCourses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      toast.error("Failed to load courses");
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [role, userId]);
  
  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    } catch (e) {
      return "";
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading courses...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Course Management</h1>
            <p className="text-muted-foreground">
              {role === 'admin' ? 'Manage university curriculum and enrollment' : 'Manage your assigned teaching courses'}
            </p>
          </div>
          <CreateCourseDialog onCourseCreated={fetchCourses} />
        </div>
        
        <Tabs defaultValue="All" className="w-full">
          <TabsList className="mb-4">
            {courseTabs.map((tab) => (
              <TabsTrigger key={tab} value={tab}>
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>
          
          {courseTabs.map((tab) => {
            const filteredCourses = (courses || []).filter(course => {
              if (!course) return false;
              const status = course.status || "active";
              if (tab === "Current") return status === "active" || status === "ongoing";
              if (tab === "Past") return status === "past" || status === "completed";
              return true;
            });

            return (
              <TabsContent key={tab} value={tab} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredCourses.length > 0 ? (
                    filteredCourses.map(course => (
                      <Card key={course._id} className="overflow-hidden">
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <div className="flex-1 min-w-0">
                              <CardTitle className="text-xl truncate">{course?.title || "Untitled Course"}</CardTitle>
                              <CardDescription className="flex flex-col mt-1">
                                <span>{course?.semester || "Spring 2025"}</span>
                                {role === 'admin' && (
                                  <span className="text-xs font-semibold text-primary truncate">
                                    Teacher: {course?.teacher?.name || "Unassigned"}
                                  </span>
                                )}
                              </CardDescription>
                            </div>
                            <Badge variant={(course?.status || "active") === "active" ? "default" : "outline"} className="ml-2">
                              {course?.status || "Active"}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <p className="text-sm line-clamp-2">{course?.description || "No description provided."}</p>
                          
                          <div className="space-y-2">
                            <div className="flex items-center text-sm">
                              <Users className="mr-2 h-4 w-4 text-muted-foreground" />
                              <span>{(course?.students || []).length} Students Enrolled</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center text-sm">
                            <FileText className="mr-2 h-4 w-4 text-muted-foreground" />
                            <span>{(course?.assignments || []).length} Assignments</span>
                          </div>
                        </CardContent>
                        <CardFooter className="flex justify-between">
                          {course?._id ? (
                            <EnrollStudentsDialog 
                              courseId={course._id} 
                              courseTitle={course?.title || "Course"}
                              currentStudents={course?.students || []}
                              onEnrollmentUpdated={fetchCourses}
                            />
                          ) : <div />}
                          <Button 
                            variant="secondary" 
                            size="sm" 
                            className="uppercase text-[9px] font-black tracking-widest"
                            onClick={() => navigate(`/courses/${course._id}`)}
                          >
                            Manage Node
                          </Button>
                        </CardFooter>
                      </Card>
                    ))
                  ) : (
                    <div className="col-span-full text-center py-10 border-2 border-dashed rounded-lg">
                      <BookOpen className="mx-auto h-12 w-12 text-muted-foreground mb-3" />
                      <h3 className="text-lg font-medium">No {tab.toLowerCase()} courses found</h3>
                      <p className="text-muted-foreground">
                        {role === 'admin' 
                          ? "Start by creating a new course and assigning a teacher." 
                          : "You don't have any courses in this category yet."}
                      </p>
                    </div>
                  )}
                </div>
              </TabsContent>
            );
          })}
        </Tabs>
      </div>
    </Layout>
  );
};

export default TeacherCourses;