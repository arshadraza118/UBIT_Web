
import React, { useEffect, useState } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Calendar, CheckCircle2, Clock, FileText, Pencil, Plus, Search, Trash2, Users, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { toast } from "sonner";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { 
  Form, 
  FormControl, 
  FormDescription, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";

const TeacherAssignments = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null);
  const [selectedCourse, setSelectedCourse] = useState("all");
  const [assignments, setAssignments] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const [assignmentsRes, coursesRes] = await Promise.all([
        api.get("/assignments"),
        api.get("/courses")
      ]);
      setAssignments(assignmentsRes.data);
      setCourses(coursesRes.data);
    } catch (error: any) {
      console.error("Error fetching data:", error);
      if (error.response?.status !== 403) {
        toast.error("Failed to load assignments or courses");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);
  
  // Filter assignments based on search query and selected course
  const filteredAssignments = assignments.filter(assignment => {
    const matchesSearch = 
      assignment.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (assignment.courseId?.title || "").toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCourse = selectedCourse === "all" || assignment.courseId?._id === selectedCourse;
    
    return matchesSearch && matchesCourse;
  });
  
  // Get assignments by status
  const publishedAssignments = filteredAssignments.filter(a => a.status !== 'draft');
  const draftAssignments = filteredAssignments.filter(a => a.status === 'draft');
  const gradingNeededAssignments = filteredAssignments.filter(a => 
    a.submissions?.some((s: any) => s.status === 'submitted' || s.status === 'resubmitted')
  );
  
  const formatDate = (dateString: string) => {
    if (!dateString) return "No date";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };
  
  const getDaysRemaining = (dateString: string) => {
    if (!dateString) return 0;
    const dueDate = new Date(dateString);
    const today = new Date();
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };
  
  const getSubmissionRate = (submissions: any[] = [], total: number = 0) => {
    if (total === 0) return 0;
    return (submissions.length / total) * 100;
  };

  const handleEditAssignment = (assignment: any) => {
    setSelectedAssignment(assignment);
    setEditDialogOpen(true);
  };

  const handleDeleteAssignment = (assignment: any) => {
    setSelectedAssignment(assignment);
    setDeleteDialogOpen(true);
  };

  const handleGradeNow = (assignmentId: string) => {
    navigate(`/teacher/assignments/${assignmentId}/grade`);
  };
  
  const handleCreateAssignment = () => {
    setCreateDialogOpen(true);
  };

  // Form for editing assignment
  const editForm = useForm({
    defaultValues: {
      title: "",
      courseId: "",
      dueDate: "",
      maxScore: 100,
      type: "Individual",
      description: ""
    },
  });

  // Form for creating a new assignment
  const createForm = useForm({
    defaultValues: {
      title: "",
      courseId: "",
      dueDate: "",
      maxScore: 100,
      type: "Individual",
      description: "",
      published: false,
    },
  });

  // Update form values when selected assignment changes
  useEffect(() => {
    if (selectedAssignment) {
      editForm.reset({
        title: selectedAssignment.title,
        courseId: selectedAssignment.courseId?._id || "",
        dueDate: selectedAssignment.dueDate ? selectedAssignment.dueDate.split('T')[0] : "",
        maxScore: selectedAssignment.maxScore,
        type: selectedAssignment.type || "Individual",
        description: selectedAssignment.description || ""
      });
    }
  }, [selectedAssignment, editForm]);

  const onEditSubmit = async (data: any) => {
    try {
      await api.put(`/assignments/${selectedAssignment._id}`, data);
      toast.success("Assignment updated successfully");
      setEditDialogOpen(false);
      fetchAssignments();
    } catch (error) {
      toast.error("Failed to update assignment");
    }
  };
  
  const onCreateSubmit = async (data: any) => {
    try {
      const payload = {
        ...data,
        status: data.published ? 'published' : 'draft'
      };
      await api.post("/assignments", payload);
      toast.success("Assignment created successfully");
      setCreateDialogOpen(false);
      createForm.reset();
      fetchAssignments();
    } catch (error) {
      toast.error("Failed to create assignment");
    }
  };

  const onDeleteConfirm = async () => {
    try {
      await api.delete(`/assignments/${selectedAssignment._id}`);
      toast.success("Assignment deleted successfully");
      setDeleteDialogOpen(false);
      fetchAssignments();
    } catch (error) {
      toast.error("Failed to delete assignment");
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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Assignments</h1>
            <p className="text-muted-foreground">Manage and grade course assignments</p>
          </div>
          <Button onClick={handleCreateAssignment}>
            <Plus className="mr-2 h-4 w-4" />
            Create Assignment
          </Button>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search assignments..."
              className="w-full pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center w-full sm:w-auto gap-2">
            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Course" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Courses</SelectItem>
                {courses.map((course) => (
                  <SelectItem key={course._id} value={course._id}>{course.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <Tabs defaultValue="published" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="published">
              Published ({publishedAssignments.length})
            </TabsTrigger>
            <TabsTrigger value="drafts">
              Drafts ({draftAssignments.length})
            </TabsTrigger>
            <TabsTrigger value="grading">
              Needs Grading ({gradingNeededAssignments.length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="published">
            <Card>
              <CardHeader>
                <CardTitle>Published Assignments</CardTitle>
                <CardDescription>
                  Assignments that are visible to students
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Course</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Submissions</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {publishedAssignments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                          No published assignments found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      publishedAssignments.map((assignment) => {
                        const daysRemaining = getDaysRemaining(assignment.dueDate);
                        const totalStudents = assignment.courseId?.students?.length || 0;
                        const submissionRate = getSubmissionRate(assignment.submissions, totalStudents);
                        
                        return (
                          <TableRow key={assignment._id}>
                            <TableCell>
                              <div className="font-medium">{assignment.title}</div>
                              <div className="text-sm text-muted-foreground truncate max-w-[200px]">{assignment._id}</div>
                            </TableCell>
                            <TableCell>{assignment.courseId?.title}</TableCell>
                            <TableCell>
                              <div className="flex items-center">
                                <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                                <span>{formatDate(assignment.dueDate)}</span>
                                {daysRemaining > 0 ? (
                                  <Badge variant="outline" className="ml-2">
                                    {daysRemaining} {daysRemaining === 1 ? 'day' : 'days'} left
                                  </Badge>
                                ) : (
                                  <Badge className="ml-2 bg-red-100 text-red-800 border-red-200">
                                    Overdue
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <div className="flex justify-between text-xs">
                                  <span>{assignment.submissions?.length || 0} / {totalStudents}</span>
                                  <span>{Math.round(submissionRate)}%</span>
                                </div>
                                <Progress value={submissionRate} className="h-2" />
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="capitalize">
                                {assignment.status || "published"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right space-x-2">
                              <Button size="sm" variant="outline" onClick={() => handleEditAssignment(assignment)}>
                                <Pencil className="h-4 w-4 mr-1" />
                                Edit
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleDeleteAssignment(assignment)}>
                                <Trash2 className="h-4 w-4 mr-1" />
                                Delete
                              </Button>
                              {assignment.submissions?.length > 0 && (
                                <Button size="sm" onClick={() => handleGradeNow(assignment._id)}>Grade Now</Button>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="drafts">
            <Card>
              <CardHeader>
                <CardTitle>Draft Assignments</CardTitle>
                <CardDescription>
                  Assignments that are not yet visible to students
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Course</TableHead>
                      <TableHead>Planned Due Date</TableHead>
                      <TableHead>Max Score</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {draftAssignments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                          No draft assignments found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      draftAssignments.map((assignment) => (
                        <TableRow key={assignment._id}>
                          <TableCell>
                            <div className="font-medium">{assignment.title}</div>
                            <div className="text-sm text-muted-foreground">{assignment._id}</div>
                          </TableCell>
                          <TableCell>{assignment.courseId?.title}</TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                              <span>{formatDate(assignment.dueDate)}</span>
                            </div>
                          </TableCell>
                          <TableCell>{assignment.maxScore} points</TableCell>
                          <TableCell className="text-right space-x-2">
                            <Button size="sm" variant="outline" onClick={() => handleEditAssignment(assignment)}>
                              <Pencil className="h-4 w-4 mr-1" />
                              Edit
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDeleteAssignment(assignment)}>
                              <Trash2 className="h-4 w-4 mr-1" />
                              Delete
                            </Button>
                            <Button size="sm" onClick={() => onEditSubmit({...assignment, status: 'published'})}>Publish</Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="grading">
            <Card>
              <CardHeader>
                <CardTitle>Assignments Needing Grading</CardTitle>
                <CardDescription>
                  Assignments with ungraded submissions
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Course</TableHead>
                      <TableHead>Submissions</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {gradingNeededAssignments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                          No assignments need grading at this time.
                        </TableCell>
                      </TableRow>
                    ) : (
                      gradingNeededAssignments.map((assignment) => (
                        <TableRow key={assignment._id}>
                          <TableCell>
                            <div className="font-medium">{assignment.title}</div>
                            <div className="text-sm text-muted-foreground">{assignment._id}</div>
                          </TableCell>
                          <TableCell>{assignment.courseId?.title}</TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <Users className="mr-2 h-4 w-4 text-muted-foreground" />
                              <span>{assignment.submissions?.length || 0} / {assignment.courseId?.students?.length || 0}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                             <Badge variant="outline">Submissions Ready</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button size="sm" onClick={() => handleGradeNow(assignment._id)}>Grade Now</Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit Assignment Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Assignment</DialogTitle>
            <DialogDescription>
              Make changes to the assignment details.
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="courseId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Course</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a course" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {courses.map((course) => (
                          <SelectItem key={course._id} value={course._id}>{course.title}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="maxScore"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Maximum Score</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Assignment description" />
                    </FormControl>
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit">Save Changes</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Create Assignment Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Create New Assignment</DialogTitle>
            <DialogDescription>
              Fill in the details to create a new assignment.
            </DialogDescription>
          </DialogHeader>
          <Form {...createForm}>
            <form onSubmit={createForm.handleSubmit(onCreateSubmit)} className="space-y-4">
              <FormField
                control={createForm.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Assignment title" />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={createForm.control}
                name="courseId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Course</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a course" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {courses.map((course) => (
                          <SelectItem key={course._id} value={course._id}>{course.title}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={createForm.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={createForm.control}
                name="maxScore"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Maximum Score</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={createForm.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assignment Type</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Individual">Individual</SelectItem>
                        <SelectItem value="Group">Group</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={createForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Assignment description" />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={createForm.control}
                name="published"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                      <FormLabel>Publish Immediately</FormLabel>
                      <FormDescription>
                        Make the assignment visible to students right away
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit">Create Assignment</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Assignment Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the assignment "{selectedAssignment?.title}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onDeleteConfirm} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
};

export default TeacherAssignments;
