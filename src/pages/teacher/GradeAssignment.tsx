import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Download, FileText, User, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import api from "@/lib/api";
import { toast } from "sonner";

const GradeAssignment = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const [assignment, setAssignment] = useState<any>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [gradeDialogOpen, setGradeDialogOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null);
  const [grade, setGrade] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const [assignmentRes, submissionsRes] = await Promise.all([
        api.get(`/assignments/${assignmentId}`),
        api.get(`/assignments/${assignmentId}/submissions`)
      ]);
      setAssignment(assignmentRes.data);
      setSubmissions(submissionsRes.data);
    } catch (error) {
      console.error("Error fetching details:", error);
      toast.error("Failed to load assignment details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [assignmentId]);

  const handleGradeSubmission = (submission: any) => {
    setSelectedSubmission(submission);
    setGrade(submission.grade ? String(submission.grade) : "");
    setFeedback(submission.feedback || "");
    setGradeDialogOpen(true);
  };

  const submitGrade = async () => {
    const numericGrade = Number(grade);
    if (isNaN(numericGrade) || numericGrade < 0 || numericGrade > assignment.maxScore) {
      toast.error(`Please enter a grade between 0 and ${assignment.maxScore}.`);
      return;
    }

    try {
      await api.put(`/submissions/${selectedSubmission._id}`, {
        grade: numericGrade,
        feedback,
        status: 'graded'
      });
      toast.success("Grade submitted successfully");
      setGradeDialogOpen(false);
      fetchDetails();
    } catch (error) {
      toast.error("Failed to submit grade");
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getGradingProgress = () => {
    if (submissions.length === 0) return 0;
    const gradedCount = submissions.filter(s => s.status === "graded").length;
    return (gradedCount / submissions.length) * 100;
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
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => navigate("/teacher/assignments")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Assignments
          </Button>
        </div>

        <div>
          <h1 className="text-3xl font-bold tracking-tight">{assignment.title}</h1>
          <p className="text-muted-foreground">{assignment.courseId?.title}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Assignment Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-2">
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Due Date</dt>
                  <dd>{formatDate(assignment.dueDate)}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Maximum Score</dt>
                  <dd>{assignment.maxScore} points</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Submissions</dt>
                  <dd>{submissions.length} / {assignment.courseId?.students?.length || 0}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Grading Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {submissions.filter(s => s.status === "graded").length} of {submissions.length} graded
                    </span>
                    <span className="text-sm font-medium">
                      {Math.round(getGradingProgress())}%
                    </span>
                  </div>
                  <Progress value={getGradingProgress()} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-2">
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Average Grade</dt>
                  <dd>
                    {submissions.some(s => s.status === "graded") ? 
                      `${Math.round(submissions.filter(s => s.status === "graded").reduce((acc, s) => acc + (s.grade || 0), 0) / 
                        submissions.filter(s => s.status === "graded").length)} / ${assignment.maxScore}` : 
                      "No grades yet"}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Student Submissions</CardTitle>
            <CardDescription>Review and grade student work</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Submission Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {submissions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      No submissions found yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  submissions.map((submission) => (
                    <TableRow key={submission._id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <div className="font-medium">{submission.studentId?.name}</div>
                            <div className="text-sm text-muted-foreground">{submission.studentId?.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{formatDate(submission.submittedAt)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {submission.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {submission.status === "graded" ? `${submission.grade} / ${assignment.maxScore}` : "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            size="sm" 
                            onClick={() => handleGradeSubmission(submission)}
                          >
                            {submission.status === "graded" ? "Edit Grade" : "Grade"}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Grade Submission Dialog */}
        <Dialog open={gradeDialogOpen} onOpenChange={setGradeDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>
                {selectedSubmission?.status === "graded" ? "Edit Grade" : "Grade Submission"}
              </DialogTitle>
              <DialogDescription>
                {selectedSubmission ? `Grading ${selectedSubmission.studentId?.name}'s submission for ${assignment.title}` : ""}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {selectedSubmission?.submissionText && (
                <div className="p-3 bg-muted rounded-md max-h-[200px] overflow-auto">
                   <p className="text-sm font-medium mb-1">Submission Text:</p>
                   <p className="text-sm text-muted-foreground">{selectedSubmission.submissionText}</p>
                </div>
              )}
              {selectedSubmission?.submissionUrl && (
                <div>
                   <p className="text-sm font-medium mb-1">Submission URL:</p>
                   <a href={selectedSubmission.submissionUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">
                      {selectedSubmission.submissionUrl}
                   </a>
                </div>
              )}
              <div>
                <Label htmlFor="grade">Grade (out of {assignment.maxScore})</Label>
                <Input
                  id="grade"
                  type="number"
                  min="0"
                  max={assignment.maxScore}
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="feedback">Feedback</Label>
                <Textarea
                  id="feedback"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={5}
                  className="mt-1"
                  placeholder="Provide feedback on the submission..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setGradeDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={submitGrade}>Submit Grade</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default GradeAssignment;
