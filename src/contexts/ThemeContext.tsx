
import React, { createContext, useContext, useState, useEffect } from "react";

type Theme = "department" | "classic" | "modern";

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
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
  const [theme, setThemeState] = useState<Theme>(() => {
    // Try to get the theme from localStorage
    const storedTheme = localStorage.getItem("eduTheme");
    return (storedTheme as Theme) || "department";
  });

  // Update localStorage when theme changes
  useEffect(() => {
    localStorage.setItem("eduTheme", theme);
    // Apply theme class to document body
    document.body.classList.remove("theme-department", "theme-classic", "theme-modern");
    document.body.classList.add(`theme-${theme}`);
    
    // Log theme change for debugging
    console.log(`Theme changed to: ${theme}`);
  }, [theme]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
