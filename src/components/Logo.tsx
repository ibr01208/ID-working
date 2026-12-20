interface LogoMarkProps {
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'w-8 h-8 rounded-lg',
  md: 'w-10 h-10 rounded-xl',
  lg: 'w-14 h-14 rounded-2xl',
};

export function LogoMark({ size = 'md' }: LogoMarkProps) {
  return (
    <span
      className={`${sizeClasses[size]} bg-gradient-to-br from-blue-500 to-blue-700 inline-flex items-center justify-center shadow-md shadow-blue-500/30 flex-shrink-0`}
    >
      <svg viewBox="0 0 24 24" fill="none" className={size === 'sm' ? 'w-4.5 h-4.5 w-5 h-5' : size === 'md' ? 'w-6 h-6' : 'w-8 h-8'}>
        <path d="M12 2.5 4 6v6c0 4.6 3.2 8 8 9.5 4.8-1.5 8-4.9 8-9.5V6l-8-3.5Z" stroke="white" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="12" cy="11" r="2.2" fill="white" />
        <path d="M8.2 16.5c.9-1.5 2.3-2.3 3.8-2.3s2.9.8 3.8 2.3" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function Logo({ size = 'md', light = false }: LogoMarkProps & { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark size={size} />
      <span className="leading-none">
        <span className={`block font-extrabold tracking-tight ${light ? 'text-white' : 'text-blue-900'} ${size === 'lg' ? 'text-2xl' : 'text-lg'}`}>
          ID WORKING
        </span>
        <span className={`block text-[10px] font-medium uppercase tracking-[0.18em] ${light ? 'text-blue-200' : 'text-blue-500'}`}>
          Identity · Demo
        </span>
      </span>
    </span>
  );
}
