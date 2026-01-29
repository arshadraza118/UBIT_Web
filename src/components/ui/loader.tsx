
import React from "react";

interface LoaderProps {
  size?: "small" | "medium" | "large";
  text?: string;
}

export const Loader: React.FC<LoaderProps> = ({ 
  size = "medium", 
  text 
}) => {
  const sizeClass = {
    small: "w-5 h-5",
    medium: "w-8 h-8",
    large: "w-12 h-12",
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="loader">
        <div className={sizeClass[size]}></div>
      </div>
      {text && <p className="mt-2 text-sm text-muted-foreground">{text}</p>}
    </div>
  );
};

export const PageLoader: React.FC<{ message?: string }> = ({ message = "Loading content..." }) => (
  <div className="flex flex-col items-center justify-center min-h-[50vh]">
    <Loader size="large" />
    <p className="mt-4 text-lg text-muted-foreground">{message}</p>
  </div>
);

export const SectionLoader: React.FC<{ message?: string }> = ({ message = "Loading..." }) => (
  <div className="flex flex-col items-center justify-center p-8 bg-muted/20 rounded-lg">
    <Loader size="medium" />
    <p className="mt-2 text-muted-foreground">{message}</p>
  </div>
);

export default Loader;
