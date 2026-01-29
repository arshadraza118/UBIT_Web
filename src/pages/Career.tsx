import React, { useState, useEffect } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Calendar, MapPin, Laptop, BookOpen, Users, Loader2, Plus, ExternalLink } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";
import { format } from "date-fns";
import { useRole } from "@/contexts/RoleContext";
import AddJobDialog from "@/components/admin/AddJobDialog";
import AddEventDialog from "@/components/admin/AddEventDialog";
import AddResourceDialog from "@/components/admin/AddResourceDialog";

const Career = () => {
  const { role } = useRole();
  const [data, setData] = useState<any>({ jobs: [], events: [], resources: [] });
  const [loading, setLoading] = useState(true);

  const fetchCareerData = async () => {
    try {
      setLoading(true);
      const response = await api.get("/career");
      setData(response.data);
    } catch (error) {
      console.error("Error fetching career data:", error);
      toast.error("Failed to load career portal data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCareerData();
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

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Career Portal</h1>
            <p className="text-muted-foreground">Discover opportunities and resources for your career development</p>
          </div>
          {role === 'admin' && (
            <div className="flex gap-2">
              <AddJobDialog onJobAdded={fetchCareerData} />
              <AddEventDialog onEventAdded={fetchCareerData} />
              <AddResourceDialog onResourceAdded={fetchCareerData} />
            </div>
          )}
        </div>
        
        <Tabs defaultValue="opportunities" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="opportunities">Job Opportunities ({data.jobs.length})</TabsTrigger>
            <TabsTrigger value="events">Career Events ({data.events.length})</TabsTrigger>
            <TabsTrigger value="resources">Resources ({data.resources.length})</TabsTrigger>
          </TabsList>
          
          <TabsContent value="opportunities" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.jobs.length === 0 ? (
                <div className="col-span-full py-20 text-center border-2 border-dashed rounded-xl opacity-50">
                  <Briefcase className="h-12 w-12 mx-auto mb-3" />
                  <p>No job postings available at the moment.</p>
                </div>
              ) : (
                data.jobs.map((job: any) => (
                  <Card key={job._id} className="flex flex-col group hover:shadow-md transition-all">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg group-hover:text-primary transition-colors">{job.title}</CardTitle>
                          <CardDescription className="font-medium text-foreground/80 mt-1">{job.company}</CardDescription>
                        </div>
                        <Badge variant="secondary">{job.type}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <div className="space-y-3">
                        <div className="flex items-center text-sm text-muted-foreground">
                          <MapPin className="mr-2 h-4 w-4" />
                          <span>{job.location}</span>
                        </div>
                        <p className="text-sm line-clamp-3">{job.description}</p>
                        <div className="flex justify-between text-xs text-muted-foreground pt-2">
                          <span>Posted: {format(new Date(job.createdAt), 'MMM d')}</span>
                          <span className="text-destructive font-medium">Deadline: {format(new Date(job.deadline), 'MMM d, yyyy')}</span>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-0">
                      <Button className="w-full" asChild>
                        <a href={job.link} target="_blank" rel="noreferrer">Apply Now <ExternalLink className="ml-2 h-3 w-3" /></a>
                      </Button>
                    </CardFooter>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="events" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {data.events.length === 0 ? (
                <div className="col-span-full py-20 text-center border-2 border-dashed rounded-xl opacity-50">
                  <Calendar className="h-12 w-12 mx-auto mb-3" />
                  <p>No career events scheduled.</p>
                </div>
              ) : (
                data.events.map((event: any) => (
                  <Card key={event._id} className="overflow-hidden">
                    <CardHeader className="bg-primary/5 border-b">
                      <CardTitle className="text-lg">{event.title}</CardTitle>
                      <CardDescription>{event.organizer}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 pt-4">
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2 text-primary" />
                          <span>{format(new Date(event.date), 'MMMM d, yyyy')}</span>
                        </div>
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-2 text-primary" />
                          <span className="truncate">{event.location}</span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{event.description}</p>
                      {event.companies?.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {event.companies.map((c: string, i: number) => (
                            <Badge key={i} variant="outline" className="text-[10px]">{c}</Badge>
                          ))}
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="bg-muted/30 flex gap-2">
                      <Button variant="outline" className="flex-1">Add to Calendar</Button>
                      <Button className="flex-1">Register Now</Button>
                    </CardFooter>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="resources" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.resources.map((resource: any) => (
                <Card key={resource._id} className="hover:border-primary/50 transition-colors">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between">
                      <Badge variant="outline" className="mb-2">{resource.category}</Badge>
                      <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center text-primary">
                        <BookOpen className="h-4 w-4" />
                      </div>
                    </div>
                    <CardTitle className="text-lg">{resource.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{resource.description}</p>
                  </CardContent>
                  <CardFooter>
                    <Button variant="ghost" size="sm" className="w-full justify-start px-0 text-primary" asChild>
                      <a href={resource.link}>Access Resource <ExternalLink className="ml-2 h-3 w-3" /></a>
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default Career;