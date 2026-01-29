
import React, { useEffect, useState } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, FileText, Eye, Loader2, Plus, Send } from "lucide-react";
import { useRole } from "@/contexts/RoleContext";
import api from "@/lib/api";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

interface Assignment {
  _id: string;
  title: string;
  description: string;
  courseId: {
    _id: string;
    title: string;
  } | string;
  dueDate: string;
  status?: string;
  grade?: number;
  feedback?: string;
}

const Assignments = () => {
  const { role } = useRole();
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submissionText, setSubmissionText] = useState("");
  const [submissionUrl, setSubmissionUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const response = await api.get("/assignments");
      setAssignments(response.data);
    } catch (error) {
      console.error("Error fetching assignments:", error);
      toast.error("Failed to load assignments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const getStatusBadge = (status: string) => {
    switch(status) {
      case "pending":
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">Pending</Badge>;
      case "submitted":
      case "resubmitted":
        return <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">Submitted</Badge>;
      case "graded":
        return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">Graded</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "No date";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const handleSubmitClick = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setSubmitDialogOpen(true);
  };

  const handleViewSubmissions = (assignmentId: string) => {
    navigate(`/teacher/assignments/${assignmentId}/grade`);
  };

  const submitAssignment = async () => {
    if (!selectedAssignment) return;
    if (!submissionText && !submissionUrl) {
      toast.error("Please provide either submission text or a URL");
      return;
    }

    try {
      setIsSubmitting(true);
      await api.post(`/assignments/${selectedAssignment._id}/submissions`, {
        submissionText,
        submissionUrl
      });
      toast.success("Assignment submitted successfully!");
      setSubmitDialogOpen(false);
      setSubmissionText("");
      setSubmissionUrl("");
      fetchAssignments();
    } catch (error) {
      toast.error("Failed to submit assignment");
    } finally {
      setIsSubmitting(false);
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

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Assignments</h1>
            <p className="text-muted-foreground">Manage and track course assignments</p>
          </div>
          {role === 'teacher' && (
            <Button onClick={() => navigate("/teacher/assignments")}>
              <Plus className="mr-2 h-4 w-4" />
              Manage Assignments
            </Button>
          )}
        </div>
        
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="all">
              All ({assignments.length})
            </TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({assignments.filter(a => (a.status || "pending") === "pending").length})
            </TabsTrigger>
            <TabsTrigger value="submitted">
              Submitted ({assignments.filter(a => ["submitted", "resubmitted", "graded"].includes(a.status || "")).length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="all" className="space-y-4 pt-4">
            {assignments.length === 0 ? (
              <div className="text-center py-10 border-2 border-dashed rounded-lg">
                <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-3" />
                <h3 className="text-lg font-medium">No assignments found</h3>
                <p className="text-muted-foreground">Check back later for new assignments.</p>
              </div>
            ) : (
              assignments.map((assignment, idx) => (
                <motion.div
                  key={assignment._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  whileHover={{ y: -2 }}
                >
                  <Card className="hover:shadow-md transition-shadow duration-300">
                    <CardHeader className="p-4 flex flex-row justify-between items-center">
                      <div>
                        <CardTitle className="text-lg">{assignment.title}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {typeof assignment.courseId === 'object' ? (assignment.courseId as any).title : 'Course'}
                        </p>
                      </div>
                      {getStatusBadge(assignment.status || "pending")}
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="flex flex-col gap-1">
                           <div className="flex items-center">
                              <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                              <span className="text-sm">Due: {formatDate(assignment.dueDate)}</span>
                           </div>
                           {assignment.status === "graded" && (
                              <div className="flex items-center text-green-600 font-medium">
                                 <span className="text-sm">Grade: {assignment.grade}</span>
                              </div>
                           )}
                        </div>
                        
                        <div className="flex items-center space-x-4">
                          {role === 'student' && (assignment.status || "pending") === "pending" && (
                            <Button size="sm" onClick={() => handleSubmitClick(assignment)}>
                              Submit Now
                            </Button>
                          )}
                          {role === 'student' && (assignment.status === "submitted" || assignment.status === "resubmitted") && (
                            <Button size="sm" variant="outline" onClick={() => handleSubmitClick(assignment)}>
                              Resubmit
                            </Button>
                          )}
                          {role === 'teacher' && (
                            <Button size="sm" onClick={() => handleViewSubmissions(assignment._id)}>
                              View Submissions
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </TabsContent>
          {/* Other tabs follow similar logic... */}
        </Tabs>
      </div>

      <Dialog open={submitDialogOpen} onOpenChange={setSubmitDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Submit Assignment</DialogTitle>
            <DialogDescription>
              {selectedAssignment?.title}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="text">Submission Text</Label>
              <Textarea
                id="text"
                placeholder="Type your submission details here..."
                value={submissionText}
                onChange={(e) => setSubmissionText(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="url">External Link (Optional)</Label>
              <Input
                id="url"
                placeholder="https://github.com/your-repo"
                value={submissionUrl}
                onChange={(e) => setSubmissionUrl(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSubmitDialogOpen(false)}>Cancel</Button>
            <Button onClick={submitAssignment} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
              Submit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default Assignments;
