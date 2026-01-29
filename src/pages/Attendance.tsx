import React, { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2 } from 'lucide-react';
import api from '@/lib/api';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

const Attendance = () => {
  const { userId } = useAuth();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<any[]>([]);
  const [attendanceStats, setAttendanceStats] = useState<Record<string, { total: number, present: number }>>({});
  
  useEffect(() => {
    const fetchAttendanceData = async () => {
      try {
        setLoading(true);
        console.log("Fetching attendance for student ID:", userId);
        const [coursesRes, statsRes] = await Promise.all([
          api.get("/courses"),
          api.get(`/attendance/student/${userId}`)
        ]);
        
        console.log("Courses response:", coursesRes.data);
        console.log("Attendance stats response:", statsRes.data);
        
        // Filter courses student is actually enrolled in
        const enrolledCourses = coursesRes.data.filter((c: any) => 
          c.students && (c.students.includes(userId) || c.students.some((s: any) => (s._id || s) === userId))
        );
        
        console.log("Enrolled courses:", enrolledCourses);
        
        setCourses(enrolledCourses);
        setAttendanceStats(statsRes.data);
      } catch (error: any) {
        console.error("Error fetching attendance:", error);
        toast.error("Failed to load attendance records: " + (error.response?.data?.message || error.message));
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchAttendanceData();
    }
  }, [userId]);

  const calculateOverall = () => {
    let totalClasses = 0;
    let totalPresent = 0;
    Object.values(attendanceStats).forEach(stat => {
      totalClasses += stat.total;
      totalPresent += stat.present;
    });
    return totalClasses > 0 ? Math.round((totalPresent / totalClasses) * 100) : 0;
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

  const overallPercentage = calculateOverall();

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Attendance</h1>
          <p className="text-muted-foreground">
            Track your class attendance and stay eligible for exams
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Overall Attendance</CardTitle>
              <CardDescription>Target: 75% for exam eligibility</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 pt-2">
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold">{overallPercentage}%</span>
                  <Badge className={overallPercentage >= 75 ? "bg-green-500" : "bg-red-500"}>
                    {overallPercentage >= 75 ? "Eligible" : "At Risk"}
                  </Badge>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all ${overallPercentage >= 75 ? "bg-green-500" : "bg-red-500"}`} 
                    style={{ width: `${overallPercentage}%` }} 
                  />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="md:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle>Attendance Requirements</CardTitle>
              <CardDescription>University policy guidelines</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-green-500" />
                  <span>Above 75%: Standard eligibility for all exams.</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-yellow-500" />
                  <span>65% - 75%: Medical certificate or fine may be required.</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-red-500" />
                  <span>Below 65%: Critical risk of being barred from exams.</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Course-wise Breakdown</CardTitle>
            <CardDescription>Your attendance record for each subject</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course</TableHead>
                  <TableHead className="text-center">Classes Attended</TableHead>
                  <TableHead className="text-center">Percentage</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {courses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                      No enrolled courses found.
                    </TableCell>
                  </TableRow>
                ) : (
                  courses.map((course) => {
                    const stats = attendanceStats[course._id] || { total: 0, present: 0 };
                    const percentage = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;
                    
                    return (
                      <TableRow key={course._id}>
                        <TableCell className="font-medium">{course.title}</TableCell>
                        <TableCell className="text-center">{stats.present} / {stats.total}</TableCell>
                        <TableCell className="text-center">
                          <span className={percentage < 75 ? "text-red-600 font-bold" : ""}>
                            {percentage}%
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant={percentage >= 75 ? "outline" : "destructive"}>
                            {percentage >= 75 ? "Good" : "Shortage"}
                          </Badge>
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

export default Attendance;