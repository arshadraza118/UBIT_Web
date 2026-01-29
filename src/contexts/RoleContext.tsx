
import React, { createContext, useContext, useState } from 'react';

// Define the user roles
export type UserRole = 'admin' | 'teacher' | 'student';

// Define context type
type RoleContextType = {
  role: UserRole;
  setRole: (role: UserRole) => void;
};

// Create the context
const RoleContext = createContext<RoleContextType | undefined>(undefined);

// Create provider component
export const RoleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRoleState] = useState<UserRole>(() => {
    const savedRole = localStorage.getItem("userRole");
    return (savedRole as UserRole) || 'student';
  });

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    localStorage.setItem("userRole", newRole);
  };

  return (
    <RoleContext.Provider value={{ role, setRole }}>
      {children}
    </RoleContext.Provider>
  );
};

// Create hook to use the role context
export const useRole = (): RoleContextType => {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return context;
};
