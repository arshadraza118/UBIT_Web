import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { 
  ChevronRight, 
  Terminal, 
  Cpu, 
  ShieldCheck, 
  Globe, 
  Zap, 
  Activity, 
  BookOpen, 
  LayoutDashboard 
} from "lucide-react";

const Index = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary selection:text-primary-foreground">
      {/* HUD Header */}
      <header className="fixed top-0 w-full z-50 border-b border-primary/10 bg-background/20 backdrop-blur-2xl">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary p-1.5 rounded-lg shadow-[0_0_20px_rgba(14,165,233,0.3)]">
              <Terminal className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-black text-2xl tracking-tighter uppercase glow-text italic">
              UBIT <span className="text-primary/60 not-italic">PORTAL</span>
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            {['Systems', 'Network', 'Nodes', 'Kernel'].map((nav) => (
              <div key={nav} className="group relative flex items-center gap-1.5 cursor-help">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground group-hover:text-primary transition-colors">
                  {nav}
                </span>
                <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[8px] font-black text-green-500 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap tracking-widest">
                  ONLINE
                </span>
              </div>
            ))}
            <Button asChild className="rounded-full shadow-lg shadow-primary/20 h-9 px-6 uppercase text-[10px] font-black tracking-widest">
              <Link to="/auth/login">Initialize session</Link>
            </Button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        {/* Background Grid & Glows */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M54.62 0H60v5.38L54.62 0zM4.62 0H0v5.38L4.62 0zM0 54.62V60h5.38L0 54.62zM60 54.62V60h-5.38L60 54.62zM30 0l3 3-3 3-3-3 3-3zM0 30l3 3-3 3-3-3 3-3zM60 30l3 3-3 3-3-3 3-3zM30 60l3 3-3 3-3-3 3-3z' fill='%230ea5e9' fill-opacity='0.03'/%3E%3C/svg%3E')] opacity-50" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-5xl mx-auto text-center space-y-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary mb-4"
            >
              <Zap className="w-4 h-4 fill-current" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Next-Gen Academic Interface</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] uppercase"
            >
              Building the future of <br />
              <span className="bg-gradient-to-r from-primary via-cyan-400 to-primary/40 bg-clip-text text-transparent glow-text">
                Information Tech
              </span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="max-w-2xl mx-auto text-muted-foreground text-lg md:text-xl font-medium leading-relaxed"
            >
              Welcome to Umaer Basha Institute of Information Technology. 
              The ultimate gateway for UBIT students and faculty to manage 
              attendance, assignments, and results through our advanced neural node.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8"
            >
              <Button asChild size="lg" className="rounded-full h-14 px-10 text-xs font-black uppercase tracking-[0.2em] shadow-[0_0_30px_rgba(14,165,233,0.3)] hover:scale-105 transition-transform group">
                <Link to="/auth/login" className="flex items-center gap-2">
                  Initialize Gateway <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full h-14 px-10 text-xs font-black uppercase tracking-[0.2em] bg-white/5 border-primary/20 backdrop-blur-md hover:bg-primary/5">
                <Link to="/ai-assistant">Explore UBIT.AI</Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Department Image Section */}
      <section className="container mx-auto px-6 py-20">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative aspect-[21/9] rounded-[2rem] overflow-hidden border border-primary/20 shadow-[0_0_50px_rgba(0,0,0,0.5)] group"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
          <img 
            src="/lovable-uploads/e7361bff-fef3-4bcc-a090-85c537df1752.png" 
            alt="UBIT Department" 
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
          />
          <div className="absolute bottom-12 left-12 z-20 space-y-2">
            <h2 className="text-4xl font-black uppercase tracking-tighter text-white drop-shadow-2xl">
              Umaer Basha Institute
            </h2>
            <div className="flex items-center gap-4 text-primary font-bold uppercase tracking-[0.2em] text-xs">
              <span className="flex items-center gap-1"><Activity className="w-4 h-4" /> Root Access</span>
              <span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4" /> Secure Protocol</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-6 py-20">
        <motion.div 
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {[ 
            { 
              icon: <LayoutDashboard className="w-8 h-8" />, 
              title: "Command Center", 
              desc: "A unified dashboard for all your academic operations. Real-time data syncing across all nodes." 
            }, 
            { 
              icon: <BookOpen className="w-8 h-8" />, 
              title: "Neural Learning", 
              desc: "Access course materials and assignments with our AI-powered assistant trained for UBIT." 
            }, 
            { 
              icon: <Globe className="w-8 h-8" />, 
              title: "Global Sync", 
              desc: "Results and transcripts available anywhere, anytime with enterprise-grade encryption." 
            }
          ].map((feature, idx) => (
            <motion.div 
              key={idx} 
              variants={item}
              className="p-8 rounded-3xl border border-primary/10 bg-card/30 backdrop-blur-md hover:border-primary/40 transition-all hover:-translate-y-2 group"
            >
              <div className="bg-primary/10 w-16 h-16 rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(14,165,233,0.1)]">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold uppercase mb-4 tracking-tighter">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed text-sm">
                {feature.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Stats / Footer HUD */}
      <footer className="border-t border-primary/10 py-20 bg-muted/5">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-20 text-center">
            {[ 
              { label: "Students Online", value: "2.4K+" }, 
              { label: "Faculty Nodes", value: "150+" }, 
              { label: "Total Assignments", value: "12K+" }, 
              { label: "System Uptime", value: "99.9%" }
            ].map((stat, i) => (
              <div key={i} className="space-y-2">
                <p className="text-4xl font-black text-primary glow-text tracking-tighter">{stat.value}</p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center gap-8 pt-12 border-t border-primary/5">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">UBIT MAINNET ACTIVE</span>
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              © 2025 UMAER BASHA INSTITUTE OF INFORMATION TECHNOLOGY
            </p>
            <div className="flex gap-6">
              {['Twitter', 'GitHub', 'LinkedIn'].map(social => (
                <a key={social} href="#" className="text-[10px] font-bold uppercase tracking-widest hover:text-primary transition-colors">{social}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
