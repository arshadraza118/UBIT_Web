import React, { useState, useEffect } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Loader2, Calendar as CalendarIcon } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";
import { format } from "date-fns";

interface Task {
  _id: string;
  title: string;
  completed: boolean;
  dueDate?: string;
}

const Tasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");
  const [newDueDate, setNewDueDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await api.get("/tasks");
      setTasks(response.data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    try {
      setIsAdding(true);
      const response = await api.post("/tasks", {
        title: newTask,
        dueDate: newDueDate || undefined
      });
      setTasks([response.data, ...tasks]);
      setNewTask("");
      setNewDueDate("");
      toast.success("Task added!");
    } catch (error) {
      toast.error("Failed to add task");
    } finally {
      setIsAdding(false);
    }
  };

  const toggleTaskStatus = async (taskId: string, currentStatus: boolean) => {
    try {
      // Optimistic update
      setTasks(tasks.map(t => t._id === taskId ? { ...t, completed: !currentStatus } : t));
      
      await api.put(`/tasks/${taskId}`, {
        completed: !currentStatus
      });
    } catch (error) {
      toast.error("Failed to update task");
      // Revert on failure
      setTasks(tasks.map(t => t._id === taskId ? { ...t, completed: currentStatus } : t));
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(tasks.filter(t => t._id !== taskId));
      toast.success("Task deleted");
    } catch (error) {
      toast.error("Failed to delete task");
    }
  };

  const pendingTasks = tasks.filter(task => !task.completed);
  const completedTasks = tasks.filter(task => task.completed);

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
        <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
        <p className="text-muted-foreground">Manage your academic and personal tasks</p>
        
        <Card className="border-primary/20 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Add New Task</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row items-end gap-3">
              <div className="flex-1 w-full space-y-2">
                <Label htmlFor="new-task">What needs to be done?</Label>
                <Input 
                  id="new-task"
                  value={newTask} 
                  onChange={e => setNewTask(e.target.value)} 
                  placeholder="e.g. Study for AI midterm"
                  className="bg-muted/30"
                />
              </div>
              <div className="w-full sm:w-auto space-y-2">
                <Label htmlFor="due-date">Due Date (Optional)</Label>
                <Input 
                  id="due-date"
                  type="date"
                  value={newDueDate} 
                  onChange={e => setNewDueDate(e.target.value)} 
                  className="bg-muted/30"
                />
              </div>
              <Button type="submit" disabled={isAdding || !newTask.trim()} className="w-full sm:w-auto">
                {isAdding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                Add Task
              </Button>
            </form>
          </CardContent>
        </Card>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                <span>Pending Tasks</span>
                <span className="text-xs font-normal bg-primary/10 text-primary px-2 py-1 rounded-full">
                  {pendingTasks.length}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingTasks.length === 0 ? (
                  <div className="text-center py-10 border-2 border-dashed rounded-lg bg-muted/5">
                    <p className="text-muted-foreground text-sm">All caught up! No pending tasks.</p>
                  </div>
                ) : (
                  pendingTasks.map(task => (
                    <div key={task._id} className="flex items-center justify-between p-3 rounded-lg border bg-card hover:shadow-sm transition-all group">
                      <div className="flex items-start space-x-3">
                        <Checkbox 
                          id={`task-${task._id}`} 
                          checked={task.completed}
                          onCheckedChange={() => toggleTaskStatus(task._id, task.completed)}
                          className="mt-1"
                        />
                        <div className="space-y-1">
                          <Label 
                            htmlFor={`task-${task._id}`}
                            className="text-sm font-medium cursor-pointer"
                          >
                            {task.title}
                          </Label>
                          {task.dueDate && (
                            <p className="text-[10px] text-muted-foreground flex items-center">
                              <CalendarIcon className="h-3 w-3 mr-1" />
                              {format(new Date(task.dueDate), 'MMM d, yyyy')}
                            </p>
                          )}
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => deleteTask(task._id)}
                        className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-muted/20">
            <CardHeader>
              <CardTitle className="text-muted-foreground flex justify-between items-center">
                <span>Completed</span>
                <span className="text-xs font-normal bg-muted text-muted-foreground px-2 py-1 rounded-full">
                  {completedTasks.length}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {completedTasks.length === 0 ? (
                  <div className="text-center py-10 opacity-50">
                    <p className="text-muted-foreground text-sm">No completed tasks yet.</p>
                  </div>
                ) : (
                  completedTasks.map(task => (
                    <div key={task._id} className="flex items-center justify-between p-3 rounded-lg border bg-background/50 group">
                      <div className="flex items-start space-x-3 opacity-60">
                        <Checkbox 
                          id={`task-${task._id}`} 
                          checked={task.completed}
                          onCheckedChange={() => toggleTaskStatus(task._id, task.completed)}
                          className="mt-1"
                        />
                        <div className="space-y-1">
                          <Label 
                            htmlFor={`task-${task._id}`}
                            className="text-sm font-medium line-through decoration-muted-foreground"
                          >
                            {task.title}
                          </Label>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => deleteTask(task._id)}
                        className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Tasks;