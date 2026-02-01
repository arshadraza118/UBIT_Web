import React from 'react';
import Navbar from './Navbar';
import { 
  SidebarProvider
} from '@/components/ui/sidebar';
import CustomSidebar from './CustomSidebar';
import { useRole } from '@/contexts/RoleContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import TechBackground from './TechBackground';

interface LayoutProps {
  children: React.ReactNode;
}

class ErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean}> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <h2 className="text-xl font-bold text-destructive uppercase tracking-widest">System_Fault_Detected</h2>
          <Button onClick={() => window.location.reload()}>Reboot Interface</Button>
        </div>
      );
    }
    return this.props.children;
  }
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { role } = useRole();
  const location = useLocation();
  
  return (
    <SidebarProvider defaultOpen={true}>
      <TechBackground />
      <div className="min-h-screen flex flex-col w-full relative z-10">
        <Navbar />
        <div className="flex flex-1 w-full">
          <CustomSidebar />
          <main className="flex-1 overflow-hidden">
            <div className="container mx-auto py-6 px-4">
              <AnimatePresence mode="wait">
                <ErrorBoundary key={location.pathname}>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                  >
                    {children}
                  </motion.div>
                </ErrorBoundary>
              </AnimatePresence>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Layout;
