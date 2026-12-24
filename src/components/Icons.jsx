const PATHS = {
  test: 'M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h9',
  pen: 'M12 20h9M16.5 3.5a2.1 2.1 0 013 3L8 18l-4 1 1-4z',
  book: 'M4 19.5A2.5 2.5 0 016.5 17H20V3H6.5A2.5 2.5 0 004 5.500v14A2.5 2.5 0 006.5 22H20v-5',
  article: 'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M8 13h8M8 17h5',
  upload: 'M12 16V4M7 9l5-5 5 5M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  repeat: 'M3 12a9 9 0 0115-6.7L21 8M21 3v5h-5M21 12a9 9 0 01-15 6.7L3 16M3 21v-5h5',
  home: 'M3 11l9-8 9 8M5 9.500V21h5v-6h4v6h5V9.500',
  back: 'M15 18l-6-6 6-6',
  scale: 'M12 3v18M7 21h10M4 7h16M4 7l-3 7a3 3 0 006 0zM20 7l-3 7a3 3 0 006 0z',
};

export default function Icon({ name, size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
