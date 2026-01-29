import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Book, Clock, UserCheck, Loader2 } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";

import { motion } from "framer-motion";

interface Course {
  _id: string;
  title: string;
  description: string;
  teacher?: {
    name: string;
    email: string;
  };
  id?: string;
  status?: string;
}

const Courses = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await api.get("/courses");
      setCourses(response.data);
      
      // Fetch all courses for the 'Browse' view (Admin/All catalog)
      const allRes = await api.get("/courses"); // In a real app, this might be a different endpoint
      setAllCourses(allRes.data);
    } catch (error) {
      console.error("Error fetching courses:", error);
      toast.error("Failed to load courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  const displayedCourses = showAll ? allCourses : courses;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-cyan-400 bg-clip-text text-transparent glow-text uppercase tracking-widest">
              {showAll ? 'COURSE CATALOG' : 'MY NODES'}
            </h1>
            <p className="text-muted-foreground">{showAll ? 'University-wide course directory' : 'Manage and access your active sessions'}</p>
          </motion.div>
          <Button 
            variant={showAll ? "default" : "outline"} 
            className="shadow-sm uppercase text-[10px] font-black tracking-widest"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? 'View My Courses' : 'Browse All Courses'}
          </Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedCourses.length === 0 ? (
            <div className="col-span-full text-center py-20 border-2 border-dashed rounded-xl opacity-50">
              <BookOpen className="mx-auto h-12 w-12 text-muted-foreground mb-3" />
              <h3 className="text-lg font-medium">No courses found</h3>
              <p className="text-muted-foreground">The node directory is empty.</p>
            </div>
          ) : (
            displayedCourses.map((course, idx) => (
              <motion.div
                key={course._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ y: -5 }}
              >
                <Card className="overflow-hidden tech-card h-full">
                  <CardHeader className="pb-2 bg-primary/5">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg text-primary uppercase tracking-tighter font-black">{course.title}</CardTitle>
                      <Badge variant={(course.status || "ongoing") === "ongoing" ? "default" : "outline"} className="shadow-sm uppercase text-[9px]">
                        {(course.status || "ongoing") === "ongoing" ? "Active" : "Upcoming"}
                      </Badge>
                    </div>
                    <CardDescription className="font-mono text-[10px] uppercase tracking-widest">{course.id || "CS" + course._id.substring(0,3).toUpperCase()}</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="space-y-3">
                      <div className="flex items-center text-sm">
                        <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center mr-2">
                          <UserCheck className="h-4 w-4 text-primary" />
                        </div>
                        <span className="font-medium text-xs uppercase">{course.teacher?.name || "Instructor"}</span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed italic border-l border-primary/20 pl-3">{course.description}</p>
                    </div>
                  </CardContent>
                  <CardFooter className="bg-muted/20 border-t p-3">
                    <Button 
                      variant="ghost" 
                      className="w-full text-primary hover:bg-primary/10 transition-colors uppercase text-[10px] font-black tracking-[0.2em]"
                      onClick={() => navigate(`/courses/${course._id}`)}
                    >
                      Initialize Link
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Courses;