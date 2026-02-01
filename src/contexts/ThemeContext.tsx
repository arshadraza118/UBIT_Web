import React, { createContext, useContext, useState, useEffect } from "react";

export type ThemeFlavor = "department" | "classic" | "modern";
export type ThemeMode = "light" | "dark";

interface ThemeContextType {
  flavor: ThemeFlavor;
  mode: ThemeMode;
  setFlavor: (flavor: ThemeFlavor) => void;
  toggleMode: () => void;
  // Compatibility with previous implementation
  theme: ThemeMode; 
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [flavor, setFlavorState] = useState<ThemeFlavor>(() => {
    const stored = localStorage.getItem("themeFlavor");
    return (stored as ThemeFlavor) || "department";
  });

  const [mode, setModeState] = useState<ThemeMode>(() => {
    const stored = localStorage.getItem("themeMode");
    return (stored as ThemeMode) || "dark";
  });

  useEffect(() => {
    localStorage.setItem("themeFlavor", flavor);
    localStorage.setItem("themeMode", mode);

    // Apply mode
    if (mode === "dark") {
      document.documentElement.classList.add("dark");
      document.body.classList.remove("theme-department", "theme-classic", "theme-modern");
    } else {
      document.documentElement.classList.remove("dark");
      // Apply flavor only in light mode
      document.body.classList.remove("theme-department", "theme-classic", "theme-modern");
      document.body.classList.add(`theme-${flavor}`);
    }
  }, [flavor, mode]);

  const setFlavor = (newFlavor: ThemeFlavor) => {
    setFlavorState(newFlavor);
  };

  const toggleMode = () => {
    setModeState(prev => prev === "light" ? "dark" : "light");
  };

  return (
    <ThemeContext.Provider value={{ 
      flavor, 
      mode, 
      setFlavor, 
      toggleMode,
      theme: mode,
      toggleTheme: toggleMode
    }}>
      {children}
    </ThemeContext.Provider>
  );
};
