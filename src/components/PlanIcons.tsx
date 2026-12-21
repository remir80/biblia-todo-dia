interface IconProps {
  className?: string;
  strokeWidth?: number;
}

export function CrossIcon({className = 'w-5 h-5', strokeWidth = 2}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 3V21" />
      <path d="M7 8.5H17" />
    </svg>
  );
}

export function MenorahCrossIcon({
  className = 'w-5 h-5',
  strokeWidth = 1.9,
}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Candelabro (AT) */}
      <path d="M7.5 6.8V19" />
      <path d="M3 9.2V11.6C3 13.9 5 15.2 7.5 15.2C10 15.2 12 13.9 12 11.6V9.2" />
      <path d="M5.2 19H9.8" />
      <path d="M3 6.8V7.2" />
      <path d="M7.5 4.2V4.6" />
      <path d="M12 6.8V7.2" />
      {/* Cruz (NT) */}
      <path d="M18 6V19" />
      <path d="M15 9.8H21" />
    </svg>
  );
}
