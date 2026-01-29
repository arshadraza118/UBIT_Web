
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  BookOpen,
  Calendar,
  FileText,
  Home,
  LayoutDashboard,
  MessageSquare,
  User,
  Users,
  CheckSquare,
  Calculator,
  Settings,
  Briefcase,
  Brain,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

interface SidebarProps {
  isOpen: boolean;
}

interface SidebarItem {
  icon: React.ReactNode;
  label: string;
  href: string;
}

interface SidebarSection {
  title: string;
  items: SidebarItem[];
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen }) => {
  const location = useLocation();
  const { pathname } = location;

  const navigation: SidebarSection[] = [
    {
      title: 'Main',
      items: [
        {
          icon: <Home className="h-5 w-5" />,
          label: 'Home',
          href: '/',
        },
        {
          icon: <LayoutDashboard className="h-5 w-5" />,
          label: 'Dashboard',
          href: '/dashboard',
        },
      ],
    },
    {
      title: 'Academics',
      items: [
        {
          icon: <BookOpen className="h-5 w-5" />,
          label: 'Courses',
          href: '/courses',
        },
        {
          icon: <FileText className="h-5 w-5" />,
          label: 'Assignments',
          href: '/assignments',
        },
        {
          icon: <Calculator className="h-5 w-5" />,
          label: 'Results & CGPA',
          href: '/results',
        },
      ],
    },
    {
      title: 'Communication',
      items: [
        {
          icon: <MessageSquare className="h-5 w-5" />,
          label: 'Messages',
          href: '/messages',
        },
        {
          icon: <Users className="h-5 w-5" />,
          label: 'Forums',
          href: '/forums',
        },
      ],
    },
    {
      title: 'Organization',
      items: [
        {
          icon: <Calendar className="h-5 w-5" />,
          label: 'Calendar',
          href: '/calendar',
        },
        {
          icon: <CheckSquare className="h-5 w-5" />,
          label: 'Tasks',
          href: '/tasks',
        },
      ],
    },
    {
      title: 'Resources',
      items: [
        {
          icon: <Brain className="h-5 w-5" />,
          label: 'AI Assistant',
          href: '/ai-assistant',
        },
        {
          icon: <Briefcase className="h-5 w-5" />,
          label: 'Career',
          href: '/career',
        },
      ],
    },
    {
      title: 'User',
      items: [
        {
          icon: <User className="h-5 w-5" />,
          label: 'Profile',
          href: '/profile',
        },
        {
          icon: <Settings className="h-5 w-5" />,
          label: 'Settings',
          href: '/settings',
        },
      ],
    },
  ];

  return (
    <aside
      className={cn(
        'fixed top-16 left-0 z-30 h-[calc(100vh-4rem)] w-64 border-r bg-background transition-transform duration-300 ease-in-out',
        isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      )}
    >
      <ScrollArea className="h-full py-6">
        <div className="px-3 py-2">
          {navigation.map((section, index) => (
            <div key={index} className="mb-6">
              <h3 className="px-4 text-sm font-medium text-muted-foreground mb-2">{section.title}</h3>
              <div className="space-y-1">
                {section.items.map((item, i) => (
                  <Button
                    key={i}
                    asChild
                    variant={pathname === item.href ? 'secondary' : 'ghost'}
                    className="w-full justify-start"
                  >
                    <Link to={item.href} className="flex items-center">
                      {item.icon}
                      <span className="ml-3">{item.label}</span>
                    </Link>
                  </Button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </aside>
  );
};

export default Sidebar;
