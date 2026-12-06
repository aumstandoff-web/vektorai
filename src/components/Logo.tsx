interface LogoProps {
  className?: string;
}

export function Logo({className = ''}: LogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" fill="#E11D48" />
        <path
          d="M7 21L13 15L17.5 18.5L25 10"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M20.5 10H25V14.5"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display text-base font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0">
        VEKTOR <span className="text-rose-500">AI</span>
      </span>
    </div>
  );
}
