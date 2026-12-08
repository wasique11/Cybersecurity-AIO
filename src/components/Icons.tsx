import type { NodeKind } from '../content/schema'

type IconProps = { size?: number; className?: string }

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: false,
})

export const IconSearch = ({ size = 18, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="m15 15 5 5" />
  </svg>
)
export const IconMenu = ({ size = 20 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M4 7h16M4 12h16M4 17h10" />
  </svg>
)
export const IconClose = ({ size = 20 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)
export const IconChevron = ({ size = 14 }: IconProps) => (
  <svg {...base(size)}>
    <path d="m9 6 6 6-6 6" />
  </svg>
)
export const IconPlay = ({ size = 16 }: IconProps) => (
  <svg {...base(size)} fill="currentColor" stroke="none">
    <path d="M7 5.5v13a.6.6 0 0 0 .9.5l10.4-6.5a.6.6 0 0 0 0-1L7.9 5a.6.6 0 0 0-.9.5Z" />
  </svg>
)
export const IconPause = ({ size = 16 }: IconProps) => (
  <svg {...base(size)} fill="currentColor" stroke="none">
    <rect x="6" y="5" width="4" height="14" rx="1" />
    <rect x="14" y="5" width="4" height="14" rx="1" />
  </svg>
)
export const IconRestart = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M4 12a8 8 0 1 0 2.4-5.7" />
    <path d="M4 4v4.5h4.5" />
  </svg>
)
export const IconPrev = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M6 5v14" />
    <path d="m18 6-8 6 8 6Z" fill="currentColor" />
  </svg>
)
export const IconNext = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M18 5v14" />
    <path d="m6 6 8 6-8 6Z" fill="currentColor" />
  </svg>
)
export const IconCheck = ({ size = 14, className }: IconProps) => (
  <svg {...base(size)} className={className} strokeWidth={2.4}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
)
export const IconExternal = ({ size = 12 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M14 5h5v5M19 5l-8 8M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4" />
  </svg>
)
export const IconArrowLeft = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
)
export const IconArrowRight = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

export const IconSun = ({ size = 18 }: IconProps) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
  </svg>
)
export const IconMoon = ({ size = 18 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
  </svg>
)
export const IconFolder = ({ size = 18, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={className}>
    <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.2l2 2.2h8.8A1.5 1.5 0 0 1 21 8.7v9.8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5Z" fill="currentColor" stroke="var(--edge)" strokeWidth="1.4" strokeLinejoin="round" />
  </svg>
)
export const IconClock = ({ size = 14 }: IconProps) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
)
export const IconSteps = ({ size = 14 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M4 7h3M4 12h3M4 17h3M10 7h10M10 12h10M10 17h10" />
  </svg>
)
export const IconBars = ({ size = 14 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M6 18v-4M12 18v-8M18 18V6" />
  </svg>
)

/** Brand monogram: a trust boundary (dashed), an attack token (left) and a control (right). */
export const Monogram = ({ size = 30 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <rect x="2" y="2" width="28" height="28" rx="6" fill="var(--card)" stroke="var(--ink)" strokeWidth="2.5" />
    <path d="M16 6v20" stroke="var(--ink)" strokeWidth="2" strokeDasharray="3 2.5" />
    <circle className="tok" cx="10" cy="16" r="3.6" fill="var(--attack)" />
    <rect x="19.5" y="11" width="3.4" height="10" rx="1.2" fill="var(--defend)" />
  </svg>
)

/**
 * Node glyphs drawn on a 24x24 grid, used inside the SVG stage. Each kind has a
 * simple, distinct silhouette so diagrams stay readable without colour.
 */
export function Glyph({ kind }: { kind: NodeKind }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (kind) {
    case 'user':
      return (
        <g {...p}>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5" />
        </g>
      )
    case 'attacker':
      return (
        <g {...p}>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5" />
          <path d="M7.5 7.5h9" strokeWidth="2.4" />
        </g>
      )
    case 'insider':
      return (
        <g {...p}>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5" />
          <rect x="10" y="15.5" width="4" height="3" rx=".5" />
        </g>
      )
    case 'browser':
      return (
        <g {...p}>
          <rect x="3" y="4.5" width="18" height="15" rx="2" />
          <path d="M3 9h18" />
          <circle cx="6" cy="6.8" r=".4" />
          <circle cx="8" cy="6.8" r=".4" />
        </g>
      )
    case 'server':
      return (
        <g {...p}>
          <rect x="4" y="3.5" width="16" height="7" rx="1.5" />
          <rect x="4" y="13.5" width="16" height="7" rx="1.5" />
          <path d="M8 7h.01M8 17h.01" strokeWidth="2.6" />
        </g>
      )
    case 'api':
      return (
        <g {...p}>
          <path d="M8 6 3.5 12 8 18M16 6l4.5 6-4.5 6M13.5 5l-3 14" />
        </g>
      )
    case 'db':
      return (
        <g {...p}>
          <ellipse cx="12" cy="6" rx="7" ry="2.6" />
          <path d="M5 6v12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6M5 12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6" />
        </g>
      )
    case 'file':
      return (
        <g {...p}>
          <path d="M6 3h8l4 4v14H6Z" />
          <path d="M14 3v4h4M9 12h6M9 16h6" />
        </g>
      )
    case 'control':
      return (
        <g {...p}>
          <path d="M12 3 19 6v5.5c0 4.5-3 7.8-7 9.5-4-1.7-7-5-7-9.5V6Z" />
          <path d="m9 12 2.2 2.2L15.5 10" />
        </g>
      )
    case 'log':
      return (
        <g {...p}>
          <rect x="4" y="3.5" width="16" height="17" rx="2" />
          <path d="M8 8h8M8 12h8M8 16h5" />
        </g>
      )
    case 'cache':
      return (
        <g {...p}>
          <rect x="3.5" y="5" width="17" height="14" rx="2" />
          <path d="M3.5 10h17M3.5 14.5h17M9 5v14" />
        </g>
      )
    case 'proxy':
      return (
        <g {...p}>
          <path d="M3 12h5M16 12h5" />
          <rect x="8" y="6" width="8" height="12" rx="2" />
          <path d="m12 9 2 3-2 3" />
        </g>
      )
    case 'cloud':
      return (
        <g {...p}>
          <path d="M7 18.5h10a4 4 0 0 0 .6-8 5.5 5.5 0 0 0-10.6 1.2A3.4 3.4 0 0 0 7 18.5Z" />
        </g>
      )
    case 'device':
      return (
        <g {...p}>
          <rect x="3" y="5" width="18" height="11" rx="1.5" />
          <path d="M1.5 19h21" />
        </g>
      )
    case 'network':
      return (
        <g {...p}>
          <rect x="9" y="3" width="6" height="5" rx="1" />
          <rect x="3" y="16" width="6" height="5" rx="1" />
          <rect x="15" y="16" width="6" height="5" rx="1" />
          <path d="M12 8v4M6 16v-4h12v4" />
        </g>
      )
    case 'mail':
      return (
        <g {...p}>
          <rect x="3" y="5.5" width="18" height="13" rx="2" />
          <path d="m3.5 7 8.5 6 8.5-6" />
        </g>
      )
    case 'phone':
      return (
        <g {...p}>
          <rect x="7" y="2.5" width="10" height="19" rx="2.2" />
          <path d="M11 18.5h2" />
        </g>
      )
    case 'service':
      return (
        <g {...p}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
        </g>
      )
    case 'pipeline':
      return (
        <g {...p}>
          <circle cx="5" cy="12" r="2.2" />
          <circle cx="12" cy="12" r="2.2" />
          <circle cx="19" cy="12" r="2.2" />
          <path d="M7.2 12h2.6M14.2 12h2.6" />
        </g>
      )
    case 'package':
      return (
        <g {...p}>
          <path d="M12 3 20 7v10l-8 4-8-4V7Z" />
          <path d="m4 7 8 4 8-4M12 11v10" />
        </g>
      )
    case 'wifi':
      return (
        <g {...p}>
          <path d="M3 9a13 13 0 0 1 18 0M6 12.5a8.5 8.5 0 0 1 12 0M9 16a4 4 0 0 1 6 0" />
          <circle cx="12" cy="19" r=".8" fill="currentColor" />
        </g>
      )
    case 'model':
      return (
        <g {...p}>
          <circle cx="6" cy="7" r="2" />
          <circle cx="6" cy="17" r="2" />
          <circle cx="18" cy="12" r="2" />
          <circle cx="12" cy="12" r="2" />
          <path d="M8 7.5 10.4 11M8 16.5 10.4 13M14 12h2" />
        </g>
      )
    case 'plant':
      return (
        <g {...p}>
          <path d="M3 20V11l5 3V11l5 3V7h3l1 13Z" />
          <path d="M18 7V4" />
        </g>
      )
    case 'door':
      return (
        <g {...p}>
          <path d="M6 21V3.5h12V21M3.5 21h17" />
          <circle cx="14.5" cy="12.5" r=".8" fill="currentColor" />
        </g>
      )
    case 'storage':
      return (
        <g {...p}>
          <path d="M4 7.5 12 4l8 3.5v9L12 20l-8-3.5Z" />
          <path d="M4 7.5 12 11l8-3.5M12 11v9" />
        </g>
      )
    case 'key':
      return (
        <g {...p}>
          <circle cx="8" cy="12" r="3.5" />
          <path d="M11.5 12H21M17.5 12v3M20 12v2.4" />
        </g>
      )
    case 'directory':
      return (
        <g {...p}>
          <rect x="9" y="3" width="6" height="4.5" rx="1" />
          <path d="M12 7.5V11M6 11h12M6 11v3M18 11v3" />
          <rect x="3.5" y="14" width="5" height="4" rx="1" />
          <rect x="15.5" y="14" width="5" height="4" rx="1" />
        </g>
      )
  }
}

export const IconGitHub = ({ size = 15 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      fill="currentColor"
      d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.53-1.33-1.29-1.69-1.29-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"
    />
  </svg>
)
export const IconDoc = ({ size = 14 }: IconProps) => (
  <svg {...base(size)} strokeWidth={1.6}>
    <path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20Z" />
    <path d="M14 3.5V8h4" />
  </svg>
)
export const IconExpand = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
  </svg>
)
export const IconShrink = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M20 4l-6 6M14 5v5h5M4 20l6-6M10 19v-5H5" />
  </svg>
)
export const IconBook = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5ZM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5Z" />
  </svg>
)
export const IconMap = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6Z M9 4v14M15 6v14" />
  </svg>
)
export const IconInfo = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 11v5M12 8v.2" />
  </svg>
)
export const IconLink = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </svg>
)
export const IconEye = ({ size = 13 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="2.8" />
  </svg>
)
export const IconLock = ({ size = 13 }: IconProps) => (
  <svg {...base(size)}>
    <rect x="5" y="10.5" width="14" height="10" rx="2" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
  </svg>
)
export const IconPulse = ({ size = 13 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M3 12h4l2-5 4 10 2-5h6" />
  </svg>
)
export const IconBell = ({ size = 13 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z M10 20.5h4" />
  </svg>
)
