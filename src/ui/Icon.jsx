const PATHS = {
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  close: 'M6 6l12 12M18 6L6 18',
  skip: 'M20 11a8 8 0 1 0-2.3 6.5M20 5v6h-6',
  listen: 'M4 9.5v5h3.5L13 19V5L7.500 9.500ZM16.500 9a4.500 4.500 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11',
  outfit: 'M8 4L3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0Z',
  hint: 'M9 17.5h6M10 21h4M9 17.5c0-2.6-3-3.8-3-7.8a6 6 0 0 1 12 0c0 4-3 5.2-3 7.8',
  share: 'M8.400 10.700l7-4M8.400 13.300l7 4M6 9.400a2.600 2.600 0 1 1 0 5.200 2.600 2.600 0 0 1 0-5.200ZM18 2.900a2.600 2.600 0 1 1 0 5.200 2.600 2.600 0 0 1 0-5.200ZM18 15.900a2.600 2.600 0 1 1 0 5.200 2.600 2.600 0 0 1 0-5.200Z',
  trophy: 'M8 4h8v6a4 4 0 0 1-8 0ZM8 6H4c0 3 1 5 4 5M16 6h4c0 3-1 5-4 5M12 14v4M8 20h8',
  settings: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM8 14.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z',
};

export function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

export function IconButton({ icon, label, pressed, onClick }) {
  return (
    <button type="button" className="icon-button" aria-label={label} aria-pressed={pressed} onClick={onClick}>
      <Icon name={icon} />
    </button>
  );
}
