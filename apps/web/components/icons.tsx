import type { ReactNode } from 'react';

interface IconProps {
  className?: string;
}

function Glyph({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className ?? 'size-4 shrink-0'}
    >
      {children}
    </svg>
  );
}

export function IconCursor({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M5 3.2l9.4 5.1-4.1 1.3-1.7 4.2L5 3.2z" />
    </Glyph>
  );
}

export function IconMove({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M10 3v14M3 10h14M7.6 5.4L10 3l2.4 2.4M7.6 14.6L10 17l2.4-2.4M5.4 7.6L3 10l2.4 2.4M14.6 7.6L17 10l-2.4 2.4" />
    </Glyph>
  );
}

export function IconNote({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M4 4h8.4L16 7.6V16H4V4z" />
      <path d="M12.2 4v3.8H16" />
    </Glyph>
  );
}

export function IconFrame({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M3 6.5V3h3.5M17 6.5V3h-3.5M3 13.5V17h3.5M17 13.5V17h-3.5" />
    </Glyph>
  );
}

export function IconPlus({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M10 4.5v11M4.5 10h11" />
    </Glyph>
  );
}

export function IconMinus({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M5 10h10" />
    </Glyph>
  );
}

export function IconX({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M5 5l10 10M15 5L5 15" />
    </Glyph>
  );
}

export function IconMenu({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M3.5 6h13M3.5 10h13M3.5 14h13" />
    </Glyph>
  );
}

export function IconPlay({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M6.5 4.4l8.4 5.6-8.4 5.6V4.4z" />
    </Glyph>
  );
}

export function IconExternal({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M11 4h5v5M16 4l-7 7M8.5 5.5H5.5A1.5 1.5 0 004 7v7.5A1.5 1.5 0 005.5 16H13a1.5 1.5 0 001.5-1.5v-3" />
    </Glyph>
  );
}

export function IconSearch({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <circle cx="8.6" cy="8.6" r="4.6" />
      <path d="M12.1 12.1L16.3 16.3" />
    </Glyph>
  );
}

export function IconCalendar({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <rect x="3.5" y="5" width="13" height="11" rx="1.6" />
      <path d="M3.5 8.6h13M7 3.4v3.2M13 3.4v3.2" />
    </Glyph>
  );
}

export function IconArrowLeft({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M16 10H4.5M9 5.5L4.5 10 9 14.5" />
    </Glyph>
  );
}

export function IconArrowRight({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M4 10h11.5M11 5.5l4.5 4.5-4.5 4.5" />
    </Glyph>
  );
}

export function IconChevronDown({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M5.5 8l4.5 4.5L14.5 8" />
    </Glyph>
  );
}

export function IconUndo({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M7.5 5L4 8.5 7.5 12" />
      <path d="M4 8.5h7.6a4.4 4.4 0 010 8.8H8" />
    </Glyph>
  );
}

export function IconRefresh({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M16 10a6 6 0 01-10.4 4.1M4 10a6 6 0 0110.4-4.1" />
      <path d="M14.6 2.6v3.6H11M5.4 17.4v-3.6H9" />
    </Glyph>
  );
}

export function IconUsers({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <circle cx="7.6" cy="7" r="2.6" />
      <path d="M3 16.2c0-2.6 2-4.1 4.6-4.1s4.6 1.5 4.6 4.1" />
      <circle cx="13.8" cy="8.1" r="2" />
      <path d="M13.4 12.3c2.1.2 3.7 1.5 3.7 3.6" />
    </Glyph>
  );
}

export function IconUserPlus({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <circle cx="8" cy="7" r="2.7" />
      <path d="M2.8 16.5c0-2.8 2.3-4.5 5.2-4.5 1.2 0 2.3.3 3.2.8M15.5 7v6M12.5 10h6" />
    </Glyph>
  );
}

export function IconSettings({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M3 6h7.6M14.6 6H17M3 14h2.4M9.4 14H17" />
      <circle cx="12.6" cy="6" r="1.9" />
      <circle cx="7.4" cy="14" r="1.9" />
    </Glyph>
  );
}

export function IconColumns({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <rect x="3.2" y="4.2" width="13.6" height="11.6" rx="1.6" />
      <path d="M7.9 4.2v11.6M12.1 4.2v11.6" />
    </Glyph>
  );
}

export function IconEdit({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M12.7 4.3l3 3L7.4 15.6l-4 1 1-4L12.7 4.3z" />
    </Glyph>
  );
}

export function IconSun({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <circle cx="10" cy="10" r="3.4" />
      <path d="M10 2.8v1.7M10 15.5v1.7M2.8 10h1.7M15.5 10h1.7M4.9 4.9l1.2 1.2M13.9 13.9l1.2 1.2M15.1 4.9l-1.2 1.2M6.1 13.9l-1.2 1.2" />
    </Glyph>
  );
}

export function IconMoon({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M15.6 12.3A6.6 6.6 0 017.7 4.4a6.6 6.6 0 107.9 7.9z" />
    </Glyph>
  );
}

export function IconCheck({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M4.5 10.5l3.5 3.5 7.5-8" />
    </Glyph>
  );
}

export function IconFit({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M4 7.5V4h3.5M16 7.5V4h-3.5M4 12.5V16h3.5M16 12.5V16h-3.5" />
    </Glyph>
  );
}

export function IconLogOut({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M8 4H4.5v12H8M12.5 6.5L16 10l-3.5 3.5M16 10H8" />
    </Glyph>
  );
}

export function IconAlert({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M10 3.2l7 12.4H3L10 3.2z" />
      <path d="M10 8.1v3.4M10 13.7v.2" />
    </Glyph>
  );
}

export function IconArrowUp({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M10 16V4.5M5.5 9L10 4.5 14.5 9" />
    </Glyph>
  );
}

export function IconArrowDown({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M10 4v11.5M5.5 11l4.5 4.5L14.5 11" />
    </Glyph>
  );
}

export function IconEye({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M2.5 10s2.8-5 7.5-5 7.5 5 7.5 5-2.8 5-7.5 5-7.5-5-7.5-5z" />
      <circle cx="10" cy="10" r="2.2" />
    </Glyph>
  );
}

export function IconEyeOff({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M4.2 5.2C3.1 6.4 2.5 7.6 2.5 7.6s2.8 5 7.5 5c1.1 0 2.1-.2 3-.6M7.3 4.2c.8-.3 1.7-.4 2.7-.4 4.7 0 7.5 5 7.5 5s-.7 1.2-2 2.4" />
      <path d="M8.4 8.4a2.2 2.2 0 013.2 3.2M3.5 3.5l13 13" />
    </Glyph>
  );
}

export function IconCopy({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <rect x="7" y="7" width="9.5" height="10" rx="1.8" />
      <path d="M13 7V5.3A1.8 1.8 0 0011.2 3.5H5.3A1.8 1.8 0 003.5 5.3v7.4A1.8 1.8 0 005.3 14.5H7" />
    </Glyph>
  );
}

export function IconPrint({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M6 7V4.2A1.2 1.2 0 017.2 3h5.6A1.2 1.2 0 0114 4.2V7" />
      <rect x="3" y="7" width="14" height="7" rx="1.6" />
      <path d="M6 11.5h8v4.3A1.2 1.2 0 0112.8 17H7.2A1.2 1.2 0 016 15.8v-4.3z" />
      <path d="M13.5 9.6h.6" />
    </Glyph>
  );
}

export function IconRecap({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M5 3.2h7l3.2 3.2v10.4H5V3.2z" />
      <path d="M12 3.2v3.4h3.2M7.6 10h4.8M7.6 13h4.8M7.6 7.6h1.8" />
    </Glyph>
  );
}

export function IconMore({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <circle cx="4.6" cy="10" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="10" cy="10" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="15.4" cy="10" r="1.15" fill="currentColor" stroke="none" />
    </Glyph>
  );
}

export function IconGrid({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <rect x="3.2" y="3.2" width="5.6" height="5.6" rx="1.2" />
      <rect x="11.2" y="3.2" width="5.6" height="5.6" rx="1.2" />
      <rect x="3.2" y="11.2" width="5.6" height="5.6" rx="1.2" />
      <rect x="11.2" y="11.2" width="5.6" height="5.6" rx="1.2" />
    </Glyph>
  );
}

export function IconList({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M7.2 5h9.6M7.2 10h9.6M7.2 15h9.6" />
      <circle cx="3.8" cy="5" r="1" fill="currentColor" stroke="none" />
      <circle cx="3.8" cy="10" r="1" fill="currentColor" stroke="none" />
      <circle cx="3.8" cy="15" r="1" fill="currentColor" stroke="none" />
    </Glyph>
  );
}

export function IconActivity({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M2.8 10h3.1l2-5.2 3.4 10.4 2.1-5.2h3.8" />
    </Glyph>
  );
}

export function IconClock({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <circle cx="10" cy="10" r="6.4" />
      <path d="M10 6.3V10l2.5 1.5" />
    </Glyph>
  );
}

export function IconVote({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <circle cx="10" cy="10" r="6.5" />
      <circle cx="7.2" cy="10" r="1" fill="currentColor" stroke="none" />
      <circle cx="10" cy="10" r="1" fill="currentColor" stroke="none" />
      <circle cx="12.8" cy="10" r="1" fill="currentColor" stroke="none" />
    </Glyph>
  );
}
