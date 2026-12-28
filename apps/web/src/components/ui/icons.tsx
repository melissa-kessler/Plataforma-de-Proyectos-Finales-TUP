import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 20, children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const SearchIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </Svg>
);
export const CheckIcon = (p: IconProps) => (
  <Svg strokeWidth={2.6} {...p}>
    <path d="M5 12l5 5L20 7" />
  </Svg>
);
export const BellIcon = (p: IconProps) => (
  <Svg size={24} strokeWidth={1.9} {...p}>
    <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0" />
  </Svg>
);
export const UploadIcon = (p: IconProps) => (
  <Svg size={40} strokeWidth={1.8} {...p}>
    <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3" />
  </Svg>
);
export const GithubIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M9 19c-4.5 1.5-4.5-2.5-6.5-3M15.5 22v-3.9a3.4 3.4 0 00-.9-2.6c3-.3 6.1-1.5 6.1-6.6a5 5 0 00-1.4-3.5 4.7 4.7 0 00-.1-3.5s-1.1-.3-3.7 1.4a12.8 12.8 0 00-6.8 0C5.6 2.6 4.5 2.9 4.5 2.9a4.7 4.7 0 00-.1 3.5A5 5 0 003 9.9c0 5.1 3.1 6.3 6.1 6.6a3.4 3.4 0 00-.9 2.6V22" />
  </Svg>
);
export const ShieldCheckIcon = (p: IconProps) => (
  <Svg size={26} strokeWidth={1.8} {...p}>
    <path d="M9 12l2 2 4-4M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </Svg>
);
export const GlobeIcon = (p: IconProps) => (
  <Svg size={26} strokeWidth={1.8} {...p}>
    <path d="M12 21a9 9 0 100-18 9 9 0 000 18zM3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
  </Svg>
);
export const CodeIcon = (p: IconProps) => (
  <Svg size={26} strokeWidth={1.8} {...p}>
    <path d="M16 18l6-6-6-6M8 6l-6 6 6 6" />
  </Svg>
);
export const BriefcaseIcon = (p: IconProps) => (
  <Svg size={26} strokeWidth={1.8} {...p}>
    <path d="M4 7h16a1 1 0 011 1v11a1 1 0 01-1 1H4a1 1 0 01-1-1V8a1 1 0 011-1zM9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M3 13h18" />
  </Svg>
);
export const MenuIcon = (p: IconProps) => (
  <Svg size={22} strokeWidth={2} {...p}>
    <path d="M4 6h16M4 12h16M4 18h16" />
  </Svg>
);
export const CloseIcon = (p: IconProps) => (
  <Svg size={22} strokeWidth={2} {...p}>
    <path d="M18 6L6 18M6 6l12 12" />
  </Svg>
);
