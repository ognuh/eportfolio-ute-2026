import React from "react";

interface IconProps {
  className?: string;
}

const STROKE_PROPS = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "square" as const,
  strokeLinejoin: "miter" as const,
};

export function ShieldSealIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" {...STROKE_PROPS} className={className} aria-hidden="true">
      <path d="M10 2L17 5V10.5C17 14.3 13.9 17.2 10 18.3C6.1 17.2 3 14.3 3 10.5V5L10 2Z" />
      <path d="M7.2 10.2L9.2 12.2L13.2 8.2" />
    </svg>
  );
}

export function ClockStatusIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" {...STROKE_PROPS} className={className} aria-hidden="true">
      <circle cx="10" cy="10" r="7.5" />
      <path d="M10 6V10L12.8 11.8" />
    </svg>
  );
}

export function AlertStatusIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" {...STROKE_PROPS} className={className} aria-hidden="true">
      <path d="M10 2.5L18 17H2L10 2.5Z" />
      <path d="M10 8V11.8" />
      <circle cx="10" cy="14.3" r="0.85" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function QrCodeIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" {...STROKE_PROPS} className={className} aria-hidden="true">
      <rect x="2.5" y="2.5" width="5.5" height="5.5" />
      <rect x="12" y="2.5" width="5.5" height="5.5" />
      <rect x="2.5" y="12" width="5.5" height="5.5" />
      <path d="M12 12H14.5V14.5H12V12ZM15.5 15.5H17.5V17.5H15.5V15.5ZM12 16.5H14" />
    </svg>
  );
}

export function DocumentIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" {...STROKE_PROPS} className={className} aria-hidden="true">
      <path d="M4.5 2.5H12L15.5 6V17.5H4.5V2.5Z" />
      <path d="M11.5 2.5V6.5H15.5" />
      <path d="M7 10.5H13M7 13.5H11" />
    </svg>
  );
}

export function KeyFingerprintIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" {...STROKE_PROPS} className={className} aria-hidden="true">
      <circle cx="7" cy="10" r="3.5" />
      <path d="M10.5 10H17.5M14.5 10V13M17 10V12.2" />
    </svg>
  );
}

export function SunModeIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" {...STROKE_PROPS} className={className} aria-hidden="true">
      <circle cx="10" cy="10" r="3.5" />
      <path d="M10 2V4.2M10 15.8V18M2 10H4.2M15.8 10H18M4.3 4.3L5.9 5.9M14.1 14.1L15.7 15.7M15.7 4.3L14.1 5.9M5.9 14.1L4.3 15.7" />
    </svg>
  );
}

export function MoonModeIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" {...STROKE_PROPS} className={className} aria-hidden="true">
      <path d="M15.8 12.6A6.5 6.5 0 0 1 7.4 4.2A6.5 6.5 0 1 0 15.8 12.6Z" />
    </svg>
  );
}

export function MenuLinesIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" {...STROKE_PROPS} className={className} aria-hidden="true">
      <path d="M3 5.5H17M3 10H17M3 14.5H17" />
    </svg>
  );
}

export function CloseMarkIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" {...STROKE_PROPS} className={className} aria-hidden="true">
      <path d="M4.5 4.5L15.5 15.5M15.5 4.5L4.5 15.5" />
    </svg>
  );
}

export function ExternalLinkIcon({ className = "w-3.5 h-3.5" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" {...STROKE_PROPS} className={className} aria-hidden="true">
      <path d="M11 3.5H16.5V9" />
      <path d="M9.5 10.5L16.2 3.8" />
      <path d="M15 12V16.5H3.5V5H8" />
    </svg>
  );
}

export function CopyIcon({ className = "w-3.5 h-3.5" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" {...STROKE_PROPS} className={className} aria-hidden="true">
      <rect x="7" y="7" width="9.5" height="9.5" />
      <path d="M13 7V3.5H3.5V13H7" />
    </svg>
  );
}

export function CheckIcon({ className = "w-3.5 h-3.5" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" {...STROKE_PROPS} className={className} aria-hidden="true">
      <path d="M4 10.5L8.2 14.7L16.2 6" />
    </svg>
  );
}

export function DownloadIcon({ className = "w-3.5 h-3.5" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" {...STROKE_PROPS} className={className} aria-hidden="true">
      <path d="M10 3V13.2" />
      <path d="M6.2 9.8L10 13.6L13.8 9.8" />
      <path d="M3.5 16.5H16.5" />
    </svg>
  );
}

export function MailIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" {...STROKE_PROPS} className={className} aria-hidden="true">
      <rect x="2.5" y="4.5" width="15" height="11" />
      <path d="M2.5 6L10 11L17.5 6" />
    </svg>
  );
}

export function LockIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" {...STROKE_PROPS} className={className} aria-hidden="true">
      <rect x="4" y="9" width="12" height="8.5" />
      <path d="M6.5 9V6.5C6.5 4.6 8.1 3 10 3C11.9 3 13.5 4.6 13.5 6.5V9" />
    </svg>
  );
}

export function EyeIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" {...STROKE_PROPS} className={className} aria-hidden="true">
      <path d="M2 10C3.8 6.5 6.7 4.8 10 4.8C13.3 4.8 16.2 6.5 18 10C16.2 13.5 13.3 15.2 10 15.2C6.7 15.2 3.8 13.5 2 10Z" />
      <circle cx="10" cy="10" r="2.4" />
    </svg>
  );
}

export function EyeOffIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" {...STROKE_PROPS} className={className} aria-hidden="true">
      <path d="M3 3L17 17" />
      <path d="M8.4 5C8.9 4.9 9.5 4.8 10 4.8C13.3 4.8 16.2 6.5 18 10C17.3 11.4 16.3 12.6 15.1 13.5" />
      <path d="M12.3 14.8C11.6 15.1 10.8 15.2 10 15.2C6.7 15.2 3.8 13.5 2 10C2.9 8.3 4.1 7 5.6 6.1" />
    </svg>
  );
}
