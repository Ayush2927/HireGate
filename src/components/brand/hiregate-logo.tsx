import React from "react";

interface HireGateLogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "light" | "dark";
}

export function HireGateLogo({
  size = "md",
  variant = "dark",
}: HireGateLogoProps) {
  const iconSize =
    size === "sm" ? "h-7 w-7" : size === "lg" ? "h-10 w-10" : "h-8 w-8";
  const textSize =
    size === "sm" ? "text-base" : size === "lg" ? "text-xl" : "text-lg";
  const textColor = variant === "light" ? "text-white" : "text-[#0F172A]";
  const badgeStyle =
    variant === "light" ? "rounded-lg bg-white p-0.5 shadow-xs" : "";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${iconSize} ${badgeStyle} flex shrink-0 items-center justify-center`}
      >
        <img
          src="/images/hiregate-logo.png"
          alt="HireGate Logo"
          className="h-full w-full object-contain"
        />
      </span>
      <span className={`${textSize} font-bold tracking-tight leading-none ${textColor}`}>
        HireGate
      </span>
    </span>
  );
}
