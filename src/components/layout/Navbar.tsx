import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useRole } from '@/contexts/RoleContext';
import { LogOut, Settings, User, Bell, Menu } from 'lucide-react';
import { motion } from 'framer-motion';
import NotificationBar from './NotificationBar';
import { useSidebar } from '@/components/ui/sidebar';

const Navbar = () => {
  const { logout, userEmail, userName, userAvatar } = useAuth();
  const { role } = useRole();
  const { toggleSidebar } = useSidebar();
  
  const userInitials = userName ? 
    userName.split(' ').map(n => n[0]).join('').toUpperCase() : 
    (userEmail ? userEmail.split('@')[0].slice(0, 2).toUpperCase() : 'U');

  return (
    <motion.header 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-50 w-full border-b border-primary/10 bg-background/40 backdrop-blur-2xl shadow-[0_4px_30px_rgba(0,0,0,0.1)]"
    >
      <div className="flex h-16 items-center px-4 md:px-6">
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon" 
            className="md:hidden text-primary" 
            onClick={toggleSidebar}
          >
            <Menu className="h-6 w-6" />
          </Button>
          
          <Link to="/dashboard" className="flex items-center gap-2 text-lg font-bold mr-6 group">
            <div className="bg-primary p-1.5 rounded-lg shadow-[0_0_15px_rgba(14,165,233,0.4)] group-hover:scale-110 transition-transform duration-300">
              <div className="w-5 h-5 border-2 border-primary-foreground rounded-sm rotate-45 flex items-center justify-center text-primary-foreground">
                <span className="text-[10px] font-black -rotate-45">CS</span>
              </div>
            </div>
            <span className="font-display bg-gradient-to-r from-primary to-cyan-400 bg-clip-text text-transparent glow-text uppercase tracking-widest text-xl hidden sm:inline-block">Uni-Grade</span>
          </Link>
        </div>
        
        <div className="ml-auto flex items-center space-x-2 md:space-x-4">
          <NotificationBar />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative flex items-center gap-2 pl-2 pr-1 h-10 rounded-full hover:bg-primary/5 transition-all">
                <div className="hidden md:flex flex-col items-end mr-1 text-right">
                  <p className="text-xs font-bold leading-none">{userName || 'User'}</p>
                  <p className="text-[10px] leading-none text-muted-foreground capitalize">{role}</p>
                </div>
                <Avatar className="h-8 w-8 border border-primary/10 shadow-sm">
                  <AvatarImage src={userAvatar || ""} alt="User" className="object-cover" />
                  <AvatarFallback className="bg-primary/5 text-primary text-xs font-bold">{userInitials}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-bold leading-none">{userName || 'User'}</p>
                  <p className="text-xs leading-none text-muted-foreground">{userEmail}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/profile" className="cursor-pointer flex items-center py-2">
                  <User className="mr-2 h-4 w-4 text-primary" />
                  <span>Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/settings" className="cursor-pointer flex items-center py-2">
                  <Settings className="mr-2 h-4 w-4 text-primary" />
                  <span>Settings</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="cursor-pointer flex items-center text-destructive focus:text-destructive py-2"
                onClick={logout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </motion.header>
  );
};

export default Navbar;