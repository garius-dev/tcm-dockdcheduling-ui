
interface LogoProps {
  className?: string;
  showText?: boolean;
  variant?: 'default' | 'white';
}

export function Logo({
  className = "",
  showText = true,
  variant = 'default'
}: LogoProps) {
  return <div className={`flex items-center gap-3 ${className}`}>
      <div className="relative">
        <svg 
          width="32" 
          height="32" 
          viewBox="0 0 200 200" 
          xmlns="http://www.w3.org/2000/svg"
          className="rounded-lg"
        >
          <defs>
            <linearGradient id="linear-gradient" x1="204.39" y1="197.86" x2="-24.78" y2="-16.98" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#994cfd"/>
              <stop offset="1" stopColor="#259ff6"/>
            </linearGradient>
          </defs>
          <rect width="200" height="200" rx="36.84" ry="36.84" fill="url(#linear-gradient)"/>
          <g>
            <path d="M112.5,164.3l37.12-64.3-29.01-50.25-41.32,71.57-12.31-21.32,37.12-64.3h33.02l25.54,44.25,9.14,15.83c.74,1.28,1.13,2.74,1.13,4.22s-.39,2.94-1.13,4.22l-34.69,60.08h-24.62Z" fill="#fff"/>
            <path d="M62.88,164.3l-34.69-60.08c-.74-1.28-1.13-2.74-1.13-4.22s.39-2.94,1.13-4.22l34.69-60.08h24.62l-37.12,64.3,29.01,50.25,41.32-71.57,12.31,21.32-37.12,64.3h-33.02Z" fill="#fff"/>
          </g>
        </svg>
      </div>
      {showText && <span className={`text-xl font-bold ${
        variant === 'white' 
          ? 'text-white' 
          : 'bg-gradient-to-r from-garius-blue-600 to-garius-purple-600 bg-clip-text text-transparent dark:text-white'
      }`}>
          Garius ERP Suite
        </span>}
    </div>;
}
