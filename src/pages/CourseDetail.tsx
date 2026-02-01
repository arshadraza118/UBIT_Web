import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, FileText, Megaphone, Users, Loader2, Calendar } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRole } from "@/contexts/RoleContext";
import EnrollStudentsDialog from "@/components/admin/EnrollStudentsDialog";
import EditCourseDialog from "@/components/admin/EditCourseDialog";

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role } = useRole();
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      setError(false);
      const res = await api.get(`/courses/${id}`);
      if (!res.data) throw new Error("No data received");
      setCourse(res.data);
    } catch (e) {
      console.error("CourseDetail fetch error:", e);
      setError(true);
      toast.error("Error connecting to course node.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    if (id) fetchCourseDetails(); 
  }, [id]);

  if (loading) return (
    <Layout>
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <Loader2 className="animate-spin h-10 w-10 text-primary" />
        <p className="text-muted-foreground font-mono text-xs uppercase tracking-widest">Initializing Course Node...</p>
      </div>
    </Layout>
  );

  if (error || !course) return (
    <Layout>
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <p className="text-destructive font-bold">NODE_CONNECTION_FAILED</p>
        <Button onClick={() => navigate("/courses")}>Return to Directory</Button>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="space-y-6 animate-in-fade">
        <Button variant="ghost" onClick={() => navigate("/courses")} className="gap-2 -ml-2 text-muted-foreground hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> Back to Directory
        </Button>

        <div className="flex flex-col md:flex-row justify-between items-start gap-4">
          <div className="space-y-1">
            <h1 className="text-4xl font-black tracking-tighter uppercase glow-text">{course.title}</h1>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1 font-bold text-primary/80">
                <Users className="h-3 w-3" /> Instructor: {course.teacher?.name || 'Unknown'}
              </span>
              <span>•</span>
              <span className="font-mono uppercase opacity-50">{id?.substring(0,12)}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {(role === 'admin' || role === 'teacher') && (
              <div className="flex gap-2">
                <EnrollStudentsDialog 
                  courseId={course._id} 
                  courseTitle={course.title} 
                  currentStudents={course.students} 
                  onEnrollmentUpdated={fetchCourseDetails} 
                />
                <EditCourseDialog course={course} onCourseUpdated={fetchCourseDetails} />
              </div>
            )}
            <Badge className="px-4 py-1 bg-primary/20 text-primary border-primary/30 text-xs uppercase font-black tracking-widest shadow-glow">
              Active Session
            </Badge>
          </div>
        </div>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="bg-transparent border-b rounded-none w-full justify-start gap-8 h-12 mb-6">
            <TabsTrigger value="overview" className="data-[state=active]:border-primary border-b-2 border-transparent rounded-none bg-transparent px-0 font-black uppercase text-[10px] tracking-[0.2em]">01_Overview</TabsTrigger>
            <TabsTrigger value="assignments" className="data-[state=active]:border-primary border-b-2 border-transparent rounded-none bg-transparent px-0 font-black uppercase text-[10px] tracking-[0.2em]">02_Assignments</TabsTrigger>
            <TabsTrigger value="students" className="data-[state=active]:border-primary border-b-2 border-transparent rounded-none bg-transparent px-0 font-black uppercase text-[10px] tracking-[0.2em]">03_Enrollment</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card className="tech-card overflow-hidden">
              <div className="p-6">
                <h3 className="text-primary font-black uppercase text-xs tracking-widest mb-4 flex items-center gap-2">
                  <div className="w-1 h-3 bg-primary" /> System_Description
                </h3>
                <p className="text-muted-foreground leading-relaxed italic border-l-2 border-primary/20 pl-4">
                  {course.description || "No metadata available for this node."}
                </p>
              </div>
            </Card>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="tech-card p-6">
                <h3 className="text-primary font-black uppercase text-xs tracking-widest mb-4 flex items-center gap-2">
                  <Megaphone className="h-4 w-4" /> Broadcasts
                </h3>
                <p className="text-xs text-muted-foreground italic text-center py-4 border border-dashed border-primary/10 rounded-lg">
                  No active broadcasts in this channel.
                </p>
              </Card>
              <Card className="tech-card p-6">
                <h3 className="text-primary font-black uppercase text-xs tracking-widest mb-4 flex items-center gap-2">
                  <Calendar className="h-4 w-4" /> Sync_Schedule
                </h3>
                <div className="space-y-3">
                  {[
                    { label: 'Primary Session', val: 'Monday @ 09:00' },
                    { label: 'Location', val: 'Digital Lab 04' },
                    { label: 'Protocol', val: 'In-Person' }
                  ].map(s => (
                    <div key={s.label} className="flex justify-between items-center text-[10px] border-b border-primary/5 pb-2">
                      <span className="text-muted-foreground uppercase">{s.label}</span>
                      <span className="font-bold text-primary">{s.val}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="assignments">
            <div className="grid gap-4">
              {!course.assignments || course.assignments.length === 0 ? (
                <div className="text-center py-20 border-2 border-dashed border-primary/5 rounded-3xl opacity-30">
                  <FileText className="h-12 w-12 mx-auto mb-2" />
                  <p className="text-xs uppercase font-bold tracking-tighter">No tasks detected</p>
                </div>
              ) : (
                course.assignments.map((a: any) => (
                  <Card key={a._id} className="tech-card group hover:border-primary/40 cursor-pointer transition-all" onClick={() => navigate('/assignments')}>
                    <div className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="font-black uppercase tracking-tighter text-sm group-hover:text-primary transition-colors">{a.title}</h4>
                          <p className="text-[9px] text-muted-foreground font-bold tracking-widest uppercase">Access Task Node</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[9px] font-black uppercase border-primary/20">Pending_Upload</Badge>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="students">
            <Card className="tech-card p-6">
              <h3 className="text-primary font-black uppercase text-xs tracking-widest mb-6 flex items-center gap-2">
                <Users className="h-4 w-4" /> Connected_Peers
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {!course.students || course.students.length === 0 ? (
                  <p className="col-span-full text-center py-10 text-muted-foreground text-xs uppercase font-bold opacity-30">Isolated session: No other nodes detected.</p>
                ) : (
                  course.students.map((s: any) => (
                    <div key={s._id} className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-primary/5 border border-primary/10 hover:bg-primary/10 transition-colors">
                      <Avatar className="h-10 w-10 ring-2 ring-primary/20">
                        <AvatarImage src={s.avatar} />
                        <AvatarFallback className="text-xs font-black bg-background text-primary">{s.name?.slice(0,2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <span className="text-[9px] font-black text-center truncate w-full uppercase tracking-tighter">{s.name}</span>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default CourseDetail;