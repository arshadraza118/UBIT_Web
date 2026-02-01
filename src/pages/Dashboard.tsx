import React, { useEffect, useState } from "react";
import Layout from "@/components/layout/Layout";
import DashboardStats from "@/components/dashboard/DashboardStats";
import CourseProgress from "@/components/dashboard/CourseProgress";
import UpcomingDeadlines from "@/components/dashboard/UpcomingDeadlines";
import RecentAnnouncements from "@/components/dashboard/RecentAnnouncements";
import CreateAnnouncementDialog from "@/components/dashboard/CreateAnnouncementDialog";
import { useRole } from "@/contexts/RoleContext";
import { Button } from "@/components/ui/button";
import { Plus, Loader2, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "@/lib/api";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0 }
};

const Dashboard = () => {
  const { role } = useRole();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Set a timeout for the API call
      const response = await Promise.race([
        api.get("/admin/summary"),
        new Promise((_, reject) => setTimeout(() => reject(new Error("Request timeout")), 10000))
      ]) as any;
      
      setData(response.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast.error("Network slow. Using local cache or showing limited data.");
      // Provide fallback data structure to stop infinite loading
      setData({ stats: [], courses: [], upcomingEvents: [], announcements: [] });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);
  
  if (loading && !data) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-[70vh] gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground animate-pulse font-medium">Gathering university data...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-8"
      >
        <div className="flex justify-between items-end border-b border-primary/10 pb-4">
          <motion.div variants={item}>
            <motion.h1 
              animate={{ opacity: [1, 0.8, 1], textShadow: ["0 0 8px #0ea5e9", "0 0 20px #0ea5e9", "0 0 8px #0ea5e9"] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-5xl font-black tracking-tighter bg-gradient-to-r from-primary via-cyan-400 to-primary/40 bg-clip-text text-transparent glow-text uppercase"
            >
              Terminal
            </motion.h1>
            <p className="text-[10px] font-bold text-primary/60 uppercase tracking-[0.3em]">
              {role === 'admin' ? 'System Administrator Root' : 
               role === 'teacher' ? 'Faculty Command Center' : 'Student Node Interface'}
            </p>
          </motion.div>
          
          <motion.div variants={item} className="flex gap-2">
            <Button variant="ghost" size="icon" onClick={fetchDashboardData} className="rounded-full hover:rotate-180 transition-transform duration-500">
              <RefreshCw className="h-4 w-4" />
            </Button>
            {role === 'teacher' && (
              <Button size="sm" variant="outline" onClick={() => navigate("/teacher/assignments")} className="rounded-full border-primary/20 hover:bg-primary/5">
                <Plus className="mr-2 h-4 w-4" />
                Assignment
              </Button>
            )}
            {(role === 'admin' || role === 'teacher') && (
              <CreateAnnouncementDialog onAnnouncementCreated={fetchDashboardData} />
            )}
          </motion.div>
        </div>

        <motion.div variants={item}>
          <DashboardStats data={data?.stats || []} />
        </motion.div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div variants={item} className="lg:col-span-2">
            <CourseProgress data={data?.courses || []} role={role} />
          </motion.div>
          <motion.div variants={item}>
            <UpcomingDeadlines data={data?.upcomingEvents || []} />
          </motion.div>
        </div>
        
        <motion.div variants={item}>
          <RecentAnnouncements data={data?.announcements || []} />
        </motion.div>
      </motion.div>
    </Layout>
  );
};

export default Dashboard;