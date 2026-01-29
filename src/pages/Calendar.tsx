import React, { useEffect, useState } from "react";
import Layout from "@/components/layout/Layout";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import api from "@/lib/api";
import { toast } from "sonner";
import { Loader2, Plus, Calendar as CalendarIcon, Clock, Trash2 } from "lucide-react";
import { format, isSameDay } from "date-fns";
import { useRole } from "@/contexts/RoleContext";
import { cn } from "@/lib/utils";

const eventSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  date: z.string().min(1, "Date is required"),
  type: z.enum(['exam', 'meeting', 'workshop', 'holiday', 'other']),
  description: z.string().optional(),
});

const CalendarPage = () => {
  const { role } = useRole();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof eventSchema>>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: "",
      date: format(new Date(), "yyyy-MM-dd"),
      type: "meeting",
      description: "",
    }
  });

  const fetchEvents = async () => {
    try {
      setLoading(true);
      console.log("Calendar: Fetching events...");
      const response = await api.get("/calendar/events");
      console.log("Calendar: Events received:", response.data);
      setEvents(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching events:", error);
      toast.error("Failed to load calendar events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleCreateEvent = async (values: z.infer<typeof eventSchema>) => {
    try {
      setIsSubmitting(true);
      await api.post("/calendar/events", values);
      toast.success("Event added to calendar!");
      setIsDialogOpen(false);
      form.reset();
      fetchEvents();
    } catch (error) {
      toast.error("Failed to create event");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm("Are you sure you want to delete this event?")) return;
    try {
      await api.delete(`/calendar/events/${eventId}`);
      toast.success("Event removed");
      fetchEvents();
    } catch (error) {
      toast.error("Failed to delete event");
    }
  };

  const selectedDateEvents = events.filter(event => {
    try {
      return isSameDay(new Date(event.start), date || new Date());
    } catch (e) {
      return false;
    }
  });

  const upcomingEvents = events
    .filter(event => {
      try {
        return new Date(event.start) >= new Date();
      } catch (e) {
        return false;
      }
    })
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
    .slice(0, 10);

  const getBadgeVariant = (type: string) => {
    switch (type) {
      case 'exam': return 'destructive';
      case 'assignment': return 'default';
      case 'workshop': return 'secondary';
      case 'holiday': return 'outline';
      default: return 'secondary';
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
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Academic Calendar</h1>
            <p className="text-muted-foreground">Manage your schedule and important academic dates</p>
          </div>
          
          {(role === 'admin' || role === 'teacher') && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Event
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add Calendar Event</DialogTitle>
                  <DialogDescription>
                    Create a new event visible to students and faculty.
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleCreateEvent)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Event Title</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. Guest Lecture on AI" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="date"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Date</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="type"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="exam">Exam</SelectItem>
                                <SelectItem value="meeting">Meeting</SelectItem>
                                <SelectItem value="workshop">Workshop</SelectItem>
                                <SelectItem value="holiday">Holiday</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description (Optional)</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Details..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                      <Button type="submit" disabled={isSubmitting} className="w-full">
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Event
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="col-span-1 md:col-span-2 space-y-6">
            <Card className="shadow-sm overflow-hidden">
              <CardHeader className="bg-primary/5 border-b pb-4">
                <CardTitle className="flex items-center gap-2 text-primary">
                  <CalendarIcon className="h-5 w-5" />
                  Monthly Schedule
                </CardTitle>
              </CardHeader>
              <CardContent className="flex justify-center p-6">
                <CalendarComponent
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  className="rounded-md border shadow-sm"
                  modifiers={{
                    booked: events.map(e => new Date(e.start))
                  }}
                  modifiersStyles={{
                    booked: { fontWeight: 'bold', border: '2px solid hsl(var(--primary))' }
                  }}
                />
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle>Events for {date ? format(date, 'MMMM d, yyyy') : 'Selected Date'}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {selectedDateEvents.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-muted-foreground opacity-50">
                      <CalendarIcon className="h-10 w-10 mb-2" />
                      <p className="italic">No events scheduled for this day.</p>
                    </div>
                  ) : (
                    selectedDateEvents.map((event) => (
                      <div key={event.id} className="flex items-center justify-between p-4 rounded-xl border bg-card hover:shadow-md transition-all">
                        <div className="flex items-center gap-4">
                          <div className={cn("w-1.5 h-12 rounded-full", 
                            event.type === 'exam' ? 'bg-destructive' : 
                            event.type === 'assignment' ? 'bg-primary' : 
                            event.type === 'holiday' ? 'bg-orange-400' : 'bg-secondary'
                          )} />
                          <div>
                            <h4 className="font-bold text-sm leading-none mb-1.5">{event.title}</h4>
                            <p className="text-xs text-muted-foreground capitalize flex items-center gap-1">
                              <Badge variant="outline" className="text-[10px] py-0 h-4">{event.type}</Badge>
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {(role === 'admin' || role === 'teacher') && event.type !== 'assignment' && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleDeleteEvent(event.id)}
                              className="h-8 w-8 text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                          <Badge variant={getBadgeVariant(event.type)}>
                            {event.type}
                          </Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="h-full shadow-sm border-primary/10">
              <CardHeader className="bg-primary/5 border-b pb-4">
                <CardTitle className="flex items-center gap-2 text-primary">
                  <Clock className="h-5 w-5" />
                  Upcoming Highlights
                </CardTitle>
                <CardDescription>Your next 10 academic milestones</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[600px]">
                  <div className="p-4 space-y-4">
                    {upcomingEvents.length === 0 ? (
                      <p className="text-sm text-muted-foreground italic text-center py-10">No upcoming events.</p>
                    ) : (
                      upcomingEvents.map((event) => (
                        <div key={event.id} className="flex flex-col space-y-2 border-b pb-4 last:border-0 hover:bg-muted/30 p-2 rounded-lg transition-colors">
                          <div className="flex justify-between items-start">
                            <h4 className="font-semibold text-sm leading-tight max-w-[75%]">{event.title}</h4>
                            <Badge variant="outline" className="text-[9px] uppercase font-bold">{event.type}</Badge>
                          </div>
                          <div className="flex items-center justify-between">
                            <p className="text-xs text-primary font-medium">
                              {format(new Date(event.start), 'EEEE, MMM d')}
                            </p>
                            {event.type === 'assignment' && (
                              <span className="text-[10px] text-muted-foreground">Due 11:59 PM</span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
              <CardFooter className="border-t bg-muted/10 p-3">
                <p className="text-[10px] text-muted-foreground text-center w-full italic">
                  Keep track of your academic journey in real-time.
                </p>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CalendarPage;
