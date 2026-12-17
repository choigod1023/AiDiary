import React from "react";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  color?: "primary" | "secondary" | "white";
  text?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = "md",
  color = "primary",
  text,
}) => {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-12 h-12",
  };

  const colorClasses = {
    primary: "text-primary",
    secondary: "text-sub",
    white: "text-white",
  };

  return (
    <div role="status" className="flex flex-col justify-center items-center">
      <div
        className={`rounded-full border-2 border-current motion-safe:animate-spin border-t-transparent ${sizeClasses[size]} ${colorClasses[color]}`}
      />
      {text && (
        <p className="mt-2 text-body-3 text-sub">
          {text}
        </p>
      )}
    </div>
  );
};

export default LoadingSpinner;
