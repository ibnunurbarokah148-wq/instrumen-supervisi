"use client";

import React from "react";

interface ProgressBarProps {
  value?: number;
  max?: number;
  label: string;
  fillColor?: string;
  trackColor?: string;
  className?: string;
}

/**
 * Semantic native <progress> wrapper with custom CSS variable theming.
 * Omit `value` for an indeterminate loading state.
 */
export function ProgressBar({
  value,
  max = 100,
  label,
  fillColor,
  trackColor,
  className = "",
}: ProgressBarProps) {
  const customStyle = {
    ...(fillColor ? { "--progress-fill": fillColor } : {}),
    ...(trackColor ? { "--progress-track": trackColor } : {}),
  } as React.CSSProperties;

  return (
    <progress
      className={`gosupervisi-progress ${className}`}
      value={value !== undefined ? Math.min(max, Math.max(0, value)) : undefined}
      max={max}
      aria-label={label}
      style={customStyle}
    />
  );
}
