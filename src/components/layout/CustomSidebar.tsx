import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sidebar,
  SidebarContent,
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarGroupLabel,
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton,
  useSidebar
} from '@/components/ui/sidebar';
import { 
  BarChart3, 
  BookOpen, 
  CalendarDays, 
  ChevronLeft, 
  ChevronRight, 
  FileText, 
  Home, 
  MessageSquare, 
  Settings, 
  User, 
  Users,
  UserCheck,
  Briefcase,
  Brain,
  Rocket
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useRole } from '@/contexts/RoleContext';
import { useTheme } from '@/contexts/ThemeContext';

const CustomSidebar = () => {
  const { open, setOpen, isMobile, setOpenMobile } = useSidebar();
  const location = useLocation();
  const { role } = useRole();
  const { theme } = useTheme();

  // Close mobile sidebar when navigating
  const handleLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

const getNavLinkClass = ({ isActive }: { isActive: boolean }) => {
  return cn(
    "flex items-center space-x-2 w-full px-3 py-2 rounded-lg transition-all duration-300",
    isActive 
      ? "bg-primary/20 text-primary border border-primary/30 shadow-[0_0_15px_rgba(14,165,233,0.2)]" 
      : "text-muted-foreground hover:bg-white/5 hover:text-foreground",
  );
};


 const iconClassName = cn(
  "h-5 w-5 transition-transform duration-300 group-hover:scale-110",
  isMobile ? "text-white" : "text-sidebar-foreground"
);


  // Student navigation items
  const studentNavItems = [
    { to: "/dashboard", label: "Dashboard", icon: <Home className={iconClassName} /> },
    { to: "/courses", label: "Courses", icon: <BookOpen className={iconClassName} /> },
    { to: "/assignments", label: "Assignments", icon: <FileText className={iconClassName} /> },
    { to: "/attendance", label: "Attendance", icon: <UserCheck className={iconClassName} /> },
    { to: "/calendar", label: "Calendar", icon: <CalendarDays className={iconClassName} /> },
    { to: "/messages", label: "Messages", icon: <MessageSquare className={iconClassName} /> },
    { to: "/results", label: "Results", icon: <BarChart3 className={iconClassName} /> },
    { to: "/career", label: "Career", icon: <Briefcase className={iconClassName} /> },
    { to: "/launchpad", label: "Launchpad", icon: <Rocket className={iconClassName} /> },
    { to: "/ai-assistant", label: "AI Assistant", icon: <Brain className={iconClassName} /> },
  ];

  // Teacher navigation items
  const teacherNavItems = [
    { to: "/dashboard", label: "Dashboard", icon: <Home className={iconClassName} /> },
    { to: "/teacher/courses", label: "Courses", icon: <BookOpen className={iconClassName} /> },
    { to: "/teacher/assignments", label: "Assignments", icon: <FileText className={iconClassName} /> },
    { to: "/teacher/students", label: "Students", icon: <Users className={iconClassName} /> },
    { to: "/teacher/attendance", label: "Attendance", icon: <UserCheck className={iconClassName} /> },
    { to: "/calendar", label: "Calendar", icon: <CalendarDays className={iconClassName} /> },
    { to: "/messages", label: "Messages", icon: <MessageSquare className={iconClassName} /> },
    { to: "/career", label: "Career", icon: <Briefcase className={iconClassName} /> },
    { to: "/launchpad", label: "Launchpad", icon: <Rocket className={iconClassName} /> },
    { to: "/ai-assistant", label: "AI Assistant", icon: <Brain className={iconClassName} /> },
  ];

  // Admin navigation items
  const adminNavItems = [
    { to: "/dashboard", label: "Dashboard", icon: <Home className={iconClassName} /> },
    { to: "/admin/users", label: "Users", icon: <Users className={iconClassName} /> },
    { to: "/teacher/courses", label: "Courses", icon: <BookOpen className={iconClassName} /> },
    { to: "/messages", label: "Messages", icon: <MessageSquare className={iconClassName} /> },
    { to: "/career", label: "Career", icon: <Briefcase className={iconClassName} /> },
    { to: "/launchpad", label: "Launchpad", icon: <Rocket className={iconClassName} /> },
    { to: "/ai-assistant", label: "AI Assistant", icon: <Brain className={iconClassName} /> },
    { to: "/admin/settings", label: "Admin Settings", icon: <Settings className={iconClassName} /> },
  ];

  // Show navigation based on role
  const navigationItems = 
    role === 'teacher' ? teacherNavItems : 
    role === 'admin' ? adminNavItems : 
    studentNavItems;

  return (
    <>
      {/* Sidebar */}
      <Sidebar
        collapsible="icon"
        className="border-r border-sidebar-border/50 backdrop-blur-md bg-opacity-80"
      >
        {/* Desktop header */}
        <div className="h-16 flex items-center px-3 border-b border-sidebar-border/30 justify-between">
          {open ? (
            <h1 className="font-black text-primary glow-text tracking-tighter uppercase text-xs">Terminal Access</h1>
          ) : (
            <div className="w-6" /> 
          )}

          {/* Toggle button */}
          <Button
            variant="ghost"
            size="icon"
            aria-label={open ? 'Close sidebar' : 'Open sidebar'}
            onClick={() => setOpen(!open)}
            className="text-sidebar-foreground hover:text-sidebar-foreground/80 hover:bg-sidebar-accent/20 hidden md:flex"
          >
            {open ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
        </div>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel className={cn(!open && 'sr-only')}>
              Navigation
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <AnimatePresence>
                  {navigationItems.map((item, index) => (
                    <SidebarMenuItem key={item.to}>
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <SidebarMenuButton asChild className="group" onClick={handleLinkClick}>
                          <NavLink
                            to={item.to}
                            className={
                              (open || isMobile)
                                ? getNavLinkClass
                                : ({ isActive }) =>
                                    cn(
                                      'flex justify-center items-center w-full p-2 rounded-lg transition-all duration-300',
                                      isActive
                                        ? 'bg-primary text-primary-foreground shadow-md'
                                        : 'text-sidebar-foreground hover:bg-muted'
                                    )
                            }
                          >
                            {item.icon}
                            {(open || isMobile) && (
                              <motion.span 
                                initial={isMobile ? { opacity: 1 } : { opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="ml-3 font-medium"
                              >
                                {item.label}
                              </motion.span>
                            )}
                          </NavLink>
                        </SidebarMenuButton>
                      </motion.div>
                    </SidebarMenuItem>
                  ))}
                </AnimatePresence>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel className={cn(!open && 'sr-only')}>
              Account
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild onClick={handleLinkClick}>
                    <NavLink
                      to="/profile"
                      className={
                        (open || isMobile)
                          ? getNavLinkClass
                          : ({ isActive }) =>
                              cn(
                                'flex justify-center items-center w-full p-2 rounded-md',
                                isActive
                                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                                  : 'text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground'
                              )
                      }
                    >
                      <User className={iconClassName} />
                      {(open || isMobile) && <span className="ml-3">Profile</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild onClick={handleLinkClick}>
                    <NavLink
                      to="/settings"
                      className={
                        (open || isMobile)
                          ? getNavLinkClass
                          : ({ isActive }) =>
                              cn(
                                'flex justify-center items-center w-full p-2 rounded-md',
                                isActive
                                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                                  : 'text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground'
                              )
                      }
                    >
                      <Settings className={iconClassName} />
                      {(open || isMobile) && <span className="ml-3">Settings</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </>
  );
};

export default CustomSidebar;
