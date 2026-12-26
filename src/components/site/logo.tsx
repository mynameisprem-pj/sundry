import Link from "next/link";

/** A shop tag with a smile cut into it. */
export const LogoMark = () => (
  <svg viewBox="0 0 32 32" aria-hidden className="logo-mark">
    <path d="M9.2 3h13.6L29 11.4V25a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V11.4Z" fill="currentColor" />
    <circle cx="16" cy="9.5" r="2.4" className="logo-cut" />
    <path d="M9.5 17.5a6.5 6 0 0 0 13 0" fill="none" strokeWidth="3.2" strokeLinecap="round" className="logo-line" />
  </svg>
);

export const Logo = () => (
  <Link href="/" className="logo" aria-label="Sundry home">
    <LogoMark />
    sundry
  </Link>
);
