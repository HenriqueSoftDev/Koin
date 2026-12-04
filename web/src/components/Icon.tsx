// Ícones em linha (stroke), estilo minimalista. viewBox 24x24.
type IconName =
  | 'home' | 'receipt' | 'card' | 'wallet' | 'grid'
  | 'utensils' | 'cart' | 'repeat' | 'car' | 'ticket' | 'heart'
  | 'sparkles' | 'book' | 'target' | 'tag' | 'chart'
  | 'plus' | 'check' | 'chevron-left' | 'chevron-right' | 'chevron-down'
  | 'arrow-down-left' | 'arrow-up-right' | 'filter' | 'logout' | 'search'
  | 'trash' | 'pencil' | 'x' | 'moon' | 'sun' | 'info' | 'eye' | 'eye-off'

const paths: Record<IconName, string> = {
  home: 'M3 10.5 12 3l9 7.5M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2V3ZM9 8h6M9 12h6',
  card: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7ZM3 10h18M7 15h4',
  wallet: 'M3 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1M3 7v10a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-5H16a2 2 0 0 0 0 4h5',
  grid: 'M4 4h7v7H4V4ZM13 4h7v7h-7V4ZM4 13h7v7H4v-7ZM13 13h7v7h-7v-7Z',
  utensils: 'M5 3v7a2 2 0 0 0 2 2 2 2 0 0 0 2-2V3M7 12v9M17 3c-1.5 0-3 1.5-3 4s1.5 4 3 4v10',
  cart: 'M4 5h2l1.5 10.5a1.5 1.5 0 0 0 1.5 1.3h7.5a1.5 1.5 0 0 0 1.5-1.2L20.5 8H7M10 20a1 1 0 1 0 0 .01M17 20a1 1 0 1 0 0 .01',
  repeat: 'M4 8a5 5 0 0 1 5-5h6l-2-2M20 16a5 5 0 0 1-5 5H9l2 2M4 8v3M20 16v-3',
  car: 'M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11M4 11h16v6H4v-6ZM7 17v2M17 17v2M7.5 14h.01M16.5 14h.01',
  ticket: 'M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2 2 2 0 0 0 0 4 2 2 0 0 1-2 2H6a2 2 0 0 1-2-2 2 2 0 0 0 0-4ZM13 6v12',
  heart: 'M12 20s-7-4.5-7-9.5A3.5 3.5 0 0 1 12 7a3.5 3.5 0 0 1 7 3.5C19 15.5 12 20 12 20Z',
  sparkles: 'M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3ZM18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8L18 15Z',
  book: 'M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 0-2 2V4ZM5 20a2 2 0 0 1 2-2h11',
  target: 'M12 12m-9 0a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 12m-5 0a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 12h.01',
  tag: 'M3 12l8.6-8.6a2 2 0 0 1 1.4-.6H19a2 2 0 0 1 2 2v5a2 2 0 0 1-.6 1.4L12 20 3 12ZM16.5 7.5h.01',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12.5 10 17l9-10',
  'chevron-left': 'M15 6l-6 6 6 6',
  'chevron-right': 'M9 6l6 6-6 6',
  'chevron-down': 'M6 9l6 6 6-6',
  'arrow-down-left': 'M17 7 7 17M17 17H7V7',
  'arrow-up-right': 'M7 17 17 7M7 7h10v10',
  filter: 'M3 5h18l-7 8v6l-4-2v-4L3 5Z',
  logout: 'M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 12h10M17 9l3 3-3 3',
  search: 'M11 11m-7 0a7 7 0 1 0 14 0 7 7 0 1 0-14 0M20 20l-3.5-3.5',
  trash: 'M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13M10 11v6M14 11v6',
  pencil: 'M4 20h4L18.5 9.5a2 2 0 0 0-2.83-2.83L5 17.5V20ZM14 7l3 3',
  x: 'M6 6l12 12M18 6 6 18',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5Z',
  sun: 'M12 4V2M12 22v-2M6 6 4.5 4.5M19.5 19.5 18 18M4 12H2M22 12h-2M6 18l-1.5 1.5M19.5 4.5 18 6M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  info: 'M12 12m-9 0a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 11v5M12 7.5h.01',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  'eye-off': 'M2 12s3.5-7 10-7c1.2 0 2.3.2 3.3.6M22 12s-3.5 7-10 7c-1.2 0-2.3-.2-3.3-.6M9.9 9.9a3 3 0 0 0 4.2 4.2M4 4l16 16',
}

export function Icon({
  name,
  size = 20,
  stroke = 1.7,
  className,
}: {
  name: IconName
  size?: number
  stroke?: number
  className?: string
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}

export type { IconName }
