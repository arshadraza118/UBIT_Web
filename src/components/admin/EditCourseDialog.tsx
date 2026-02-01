import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import api from "@/lib/api";
import { Loader2, Settings2 } from "lucide-react";

const formSchema = z.object({
  title: z.string().min(3, "Title too short"),
  description: z.string().min(10, "Description too short"),
  teacher: z.string().min(1, "Teacher required"),
  program: z.enum(['Software Engineering', 'Computer Science', 'Artificial Intelligence']),
  shift: z.enum(['Morning', 'Evening']),
  section: z.string().min(1, "Section required"),
});

interface EditCourseDialogProps {
  course: any;
  onCourseUpdated: () => void;
}

const EditCourseDialog: React.FC<EditCourseDialogProps> = ({ course, onCourseUpdated }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [teachers, setTeachers] = useState<any[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: course.title || "",
      description: course.description || "",
      teacher: course.teacher?._id || course.teacher || "",
      program: course.program || 'Computer Science',
      shift: course.shift || 'Morning',
      section: course.section || 'A',
    },
  });

  const fetchTeachers = async () => {
    try {
      const response = await api.get("/users/faculty");
      setTeachers(response.data);
    } catch (e) {}
  };

  useEffect(() => {
    if (isOpen) fetchTeachers();
  }, [isOpen]);

  const handleSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    try {
      await api.put(`/courses/${course._id}`, values);
      toast.success("Course node updated successfully.");
      setIsOpen(false);
      onCourseUpdated();
    } catch (error: any) {
      toast.error("Failed to update node.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="border-primary/20 hover:bg-primary/5 uppercase text-[10px] font-black tracking-widest">
          Edit Node
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] glass-card border-primary/20">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black uppercase tracking-tighter">Modify Node</DialogTitle>
          <DialogDescription>Update metadata for this academic session.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField control={form.control} name="title" render={({ field }) => (
              <FormItem><FormLabel>Course Name</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
            )} />
            <FormField control={form.control} name="teacher" render={({ field }) => (
              <FormItem>
                <FormLabel>Lead Faculty</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>{teachers.map(t => <SelectItem key={t._id} value={t._id}>{t.name}</SelectItem>)}</SelectContent>
                </Select>
              </FormItem>
            )} />
            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="program" render={({ field }) => (
                <FormItem><FormLabel>Program</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="Software Engineering">SE</SelectItem><SelectItem value="Computer Science">CS</SelectItem><SelectItem value="Artificial Intelligence">AI</SelectItem></SelectContent></Select></FormItem>
              )} />
              <FormField control={form.control} name="shift" render={({ field }) => (
                <FormItem><FormLabel>Shift</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="Morning">Morning</SelectItem><SelectItem value="Evening">Evening</SelectItem></SelectContent></Select></FormItem>
              )} />
            </div>
            <FormField control={form.control} name="section" render={({ field }) => (
              <FormItem><FormLabel>Section</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
            )} />
            <FormField control={form.control} name="description" render={({ field }) => (
              <FormItem><FormLabel>Metadata / Description</FormLabel><FormControl><Textarea rows={4} {...field} /></FormControl></FormItem>
            )} />
            <Button type="submit" disabled={isLoading} className="w-full h-12 uppercase font-black tracking-widest shadow-glow">
              {isLoading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Settings2 className="h-4 w-4 mr-2" />}
              Apply Changes
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default EditCourseDialog;
