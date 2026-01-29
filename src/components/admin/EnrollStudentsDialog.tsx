import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import api from "@/lib/api";
import { Loader2, Users, Search } from "lucide-react";

interface EnrollStudentsDialogProps {
  courseId: string;
  courseTitle: string;
  currentStudents: string[];
  onEnrollmentUpdated: () => void;
}

const EnrollStudentsDialog: React.FC<EnrollStudentsDialogProps> = ({ 
  courseId, 
  courseTitle, 
  currentStudents = [], 
  onEnrollmentUpdated 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSubmitting] = useState(false);
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchStudents = async () => {
    try {
      setIsLoading(true);
      console.log("Fetching students from /api/users/students...");
      const response = await api.get("/users/students");
      console.log("Students API response:", response.data);
      
      const studentData = Array.isArray(response.data) ? response.data : [];
      setStudents(studentData);
      
      // Initialize selected students from current enrollment
      const initialSelected = (currentStudents || []).map((s: any) => s._id || s);
      console.log("Initial selected students:", initialSelected);
      setSelectedStudents(initialSelected);
    } catch (error: any) {
      console.error("Error fetching students:", error);
      const msg = error.response?.data?.message || error.message;
      toast.error(`Failed to load students: ${msg}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStudents();
    }
  }, [isOpen]);

  const handleToggleStudent = (studentId: string) => {
    setSelectedStudents(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId) 
        : [...prev, studentId]
    );
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    try {
      await api.put(`/courses/${courseId}`, {
        students: selectedStudents
      });
      toast.success("Enrollment updated successfully.");
      setIsOpen(false);
      onEnrollmentUpdated();
    } catch (error: any) {
      console.error("Error updating enrollment:", error);
      toast.error("Failed to update enrollment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Users className="mr-2 h-4 w-4" />
          Enroll Students
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Enroll Students</DialogTitle>
          <DialogDescription>
            Select students to enroll in "{courseTitle}".
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search students..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <ScrollArea className="h-[300px] border rounded-md p-4">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                No students found.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredStudents.map((student) => (
                  <div key={student._id} className="flex items-center space-x-3">
                    <Checkbox 
                      id={student._id} 
                      checked={selectedStudents.includes(student._id)}
                      onCheckedChange={() => handleToggleStudent(student._id)}
                    />
                    <label 
                      htmlFor={student._id}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      <div className="font-semibold">{student.name}</div>
                      <div className="text-xs text-muted-foreground">{student.email}</div>
                    </label>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        <div className="flex justify-between items-center">
          <div className="text-sm text-muted-foreground">
            {selectedStudents.length} students selected
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Enrollment
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EnrollStudentsDialog;
