// Premium Placera logo — minimalist "P" mark with blue gradient
// Works in both light & dark mode via the gradient stops.
export default function Logo({ size = 32, className = "" }) {
  const id = `placera-grad-${size}`;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-label="Placera"
      role="img"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="40" height="40" rx="10" fill={`url(#${id})`} />
      {/* "P" mark — geometric, modern */}
      <path
        d="M14 11h9.2c4 0 6.8 2.7 6.8 6.6 0 3.9-2.8 6.6-6.8 6.6H18v5.8c0 .55-.45 1-1 1h-2c-.55 0-1-.45-1-1V12c0-.55.45-1 1-1zm4 4v5.2h4.8c1.7 0 2.8-1 2.8-2.6s-1.1-2.6-2.8-2.6H18z"
        fill="#fff"
      />
    </svg>
  );
}
