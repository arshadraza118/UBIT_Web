import React, { useState, useEffect } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Rocket, Github, ExternalLink, Star, Plus, Loader2, Code2, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import api from "@/lib/api";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useRole } from "@/contexts/RoleContext";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const projectSchema = z.object({
  title: z.string().min(3, "Title is required"),
  description: z.string().min(10, "Description must be at least 10 chars"),
  githubUrl: z.string().url("Valid URL required").or(z.literal("")),
  demoUrl: z.string().url("Valid URL required").or(z.literal("")),
  category: z.enum(['Web', 'Mobile', 'AI/ML', 'Blockchain', 'Cybersecurity', 'Other']),
  techStack: z.string().optional(),
});

const Launchpad = () => {
  const { userId } = useAuth();
  const { role } = useRole();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = ['All', 'Web', 'Mobile', 'AI/ML', 'Blockchain', 'Cybersecurity', 'Other'];

  const form = useForm<z.infer<typeof projectSchema>>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      title: "",
      description: "",
      githubUrl: "",
      demoUrl: "",
      category: "Web",
      techStack: "",
    }
  });

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await api.get("/projects");
      setProjects(res.data);
    } catch (e) {
      toast.error("Failed to load Launchpad");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleLaunch = async (values: z.infer<typeof projectSchema>) => {
    try {
      setIsSubmitting(true);
      const payload = {
        ...values,
        techStack: values.techStack ? values.techStack.split(',').map(s => s.trim()) : []
      };
      await api.post("/projects", payload);
      toast.success("Project deployed to Launchpad!");
      setIsDialogOpen(false);
      form.reset();
      fetchProjects();
    } catch (e) {
      toast.error("Deployment failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStar = async (id: string) => {
    try {
      const res = await api.put(`/projects/${id}/star`);
      setProjects(projects.map(p => p._id === id ? { ...p, stars: res.data.stars } : p));
    } catch (e) {
      toast.error("Error toggling star");
    }
  };

  const filteredProjects = projects.filter(p => 
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.techStack.some((s: string) => s.toLowerCase().includes(search.toLowerCase()))
  );

  if (loading) return (
    <Layout>
      <div className="flex items-center justify-center h-[60vh]"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
    </Layout>
  );

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-primary/10 pb-6">
          <div>
            <h1 className="text-5xl font-black tracking-tighter bg-gradient-to-r from-primary via-purple-400 to-primary/40 bg-clip-text text-transparent glow-text uppercase">
              Launchpad
            </h1>
            <p className="text-[10px] font-bold text-primary/60 uppercase tracking-[0.3em]">Deploying UBIT Innovation</p>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search tech stack..." 
                className="pl-9 glass border-primary/10 rounded-full"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            {(role === 'student' || role === 'admin') && (
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="rounded-full shadow-lg shadow-primary/20 gap-2 uppercase text-[10px] font-black tracking-widest px-6 h-10">
                    <Rocket className="h-4 w-4" /> Deploy Project
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[550px] glass-card border-primary/20">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-black uppercase tracking-tighter">New Deployment</DialogTitle>
                    <DialogDescription>Submit your semester project to the institute's showcase.</DialogDescription>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleLaunch)} className="space-y-4">
                      <FormField control={form.control} name="title" render={({ field }) => (
                        <FormItem><FormLabel>Project Name</FormLabel><FormControl><Input placeholder="e.g. Neural Chat" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField control={form.control} name="category" render={({ field }) => (
                          <FormItem><FormLabel>Domain</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent>{categories.slice(1).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></FormItem>
                        )} />
                        <FormField control={form.control} name="techStack" render={({ field }) => (
                          <FormItem><FormLabel>Stack (comma separated)</FormLabel><FormControl><Input placeholder="e.g. React, Python" {...field} /></FormControl></FormItem>
                        )} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField control={form.control} name="githubUrl" render={({ field }) => (
                          <FormItem><FormLabel>GitHub Source</FormLabel><FormControl><Input placeholder="https://..." {...field} /></FormControl></FormItem>
                        )} />
                        <FormField control={form.control} name="demoUrl" render={({ field }) => (
                          <FormItem><FormLabel>Live URL</FormLabel><FormControl><Input placeholder="https://..." {...field} /></FormControl></FormItem>
                        )} />
                      </div>
                      <FormField control={form.control} name="description" render={({ field }) => (
                        <FormItem><FormLabel>Deployment Notes</FormLabel><FormControl><Textarea rows={4} {...field} /></FormControl></FormItem>
                      )} />
                      <Button type="submit" disabled={isSubmitting} className="w-full h-12 uppercase font-black tracking-widest">
                        {isSubmitting ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Rocket className="h-4 w-4 mr-2" />}
                        Initialize Launch
                      </Button>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        <Tabs defaultValue="All" className="w-full">
          <TabsList className="bg-transparent gap-2 mb-8">
            {categories.map(c => <TabsTrigger key={c} value={c} className="rounded-full px-6 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground border border-primary/10 uppercase text-[9px] font-black tracking-widest">{c}</TabsTrigger>)}
          </TabsList>

          {categories.map(cat => (
            <TabsContent key={cat} value={cat}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                  {filteredProjects.filter(p => cat === 'All' || p.category === cat).map((p, idx) => (
                    <motion.div
                      key={p._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      whileHover={{ scale: 1.02 }}
                    >
                      <Card className="tech-card h-full group">
                        <CardHeader>
                          <div className="flex justify-between items-start mb-2">
                            <Badge variant="outline" className="text-[9px] uppercase border-primary/20 text-primary">{p.category}</Badge>
                            <button 
                              onClick={() => handleStar(p._id)}
                              className={cn("flex items-center gap-1 transition-colors", p.stars?.includes(userId) ? "text-yellow-400" : "text-muted-foreground hover:text-yellow-400")}
                            >
                              <Star className={cn("h-4 w-4", p.stars?.includes(userId) && "fill-current")} />
                              <span className="text-xs font-bold">{p.stars?.length || 0}</span>
                            </button>
                          </div>
                          <CardTitle className="text-xl font-black uppercase tracking-tighter group-hover:text-primary transition-colors">{p.title}</CardTitle>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {p.techStack?.map((s: string) => <span key={s} className="text-[9px] font-bold text-muted-foreground">#{s}</span>)}
                          </div>
                        </CardHeader>
                        <CardContent className="flex-1">
                          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-4 italic border-l border-primary/20 pl-3">
                            {p.description}
                          </p>
                        </CardContent>
                        <CardFooter className="flex flex-col gap-4 border-t border-primary/5 pt-4">
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-6 w-6 ring-1 ring-primary/20">
                                <AvatarImage src={p.author?.avatar} />
                                <AvatarFallback className="text-[10px] uppercase font-black">{p.author?.name?.slice(0,2)}</AvatarFallback>
                              </Avatar>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{p.author?.name}</span>
                            </div>
                            <div className="flex gap-2">
                              {p.githubUrl && <a href={p.githubUrl} target="_blank" className="p-2 hover:bg-primary/10 rounded-full transition-colors"><Github className="h-4 w-4" /></a>}
                              {p.demoUrl && <a href={p.demoUrl} target="_blank" className="p-2 hover:bg-primary/10 rounded-full transition-colors"><ExternalLink className="h-4 w-4" /></a>}
                            </div>
                          </div>
                        </CardFooter>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </Layout>
  );
};

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}

export default Launchpad;
