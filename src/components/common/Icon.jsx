// VoteCam icon set.
// Every icon is drawn on a 24px grid with a 1.75 stroke and rounded ends,
// so sizes and weights match across the dashboard. Colour comes from the
// text colour (currentColor) and size from the className (h-5 w-5 etc.).

const dot = (cx, cy, r = 1.15) => <circle cx={cx} cy={cy} r={r} fill="currentColor" stroke="none" />;

const docOutline = (
  <>
    <path d="M14 3.25H7.25a2 2 0 0 0-2 2v13.5a2 2 0 0 0 2 2h9.5a2 2 0 0 0 2-2V8z" />
    <path d="M14 3.25V8h4.75" />
  </>
);

const calendarBase = (
  <>
    <rect x="3.75" y="5.25" width="16.5" height="15" rx="2.5" />
    <path d="M3.75 10h16.5M8 3.25v4M16 3.25v4" />
  </>
);

const tray = <path d="M4.5 14.5v3.25a2.25 2.25 0 0 0 2.25 2.25h10.5a2.25 2.25 0 0 0 2.25-2.25V14.5" />;

const ICONS = {
  // status
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  'check-circle': (
    <>
      <circle cx="12" cy="12" r="8.75" />
      <path d="M8.5 12.25l2.4 2.4 4.6-4.9" />
    </>
  ),
  'x-circle': (
    <>
      <circle cx="12" cy="12" r="8.75" />
      <path d="M9.5 9.5l5 5M14.5 9.5l-5 5" />
    </>
  ),
  'alert-circle': (
    <>
      <circle cx="12" cy="12" r="8.75" />
      <path d="M12 7.75v5" />
      {dot(12, 16.1, 1)}
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.75" />
      <path d="M12 11v5.25" />
      {dot(12, 7.9, 1)}
    </>
  ),
  warning: (
    <>
      <path d="M10.3 4.2a2 2 0 0 1 3.4 0l7.4 12.8a2 2 0 0 1-1.7 3H4.6a2 2 0 0 1-1.7-3z" />
      <path d="M12 9.5v4" />
      {dot(12, 16.75, 1)}
    </>
  ),
  'shield-check': (
    <>
      <path d="M12 3.25l7.25 2.75v5.5c0 4.5-3.05 7.85-7.25 9.25-4.2-1.4-7.25-4.75-7.25-9.25V6z" />
      <path d="M9 12.25l2.1 2.1 3.9-4.1" />
    </>
  ),
  spinner: (
    <>
      <circle cx="12" cy="12" r="8.75" opacity="0.25" />
      <path d="M20.75 12A8.75 8.75 0 0 0 12 3.25" />
    </>
  ),

  // navigation
  'chevron-down': <path d="M6.5 9.5l5.5 5.5 5.5-5.5" />,
  // incident priority
  'priority-low': <path d="M7 10l5 5 5-5" />,
  'priority-medium': <path d="M6.5 9.5h11M6.5 14.5h11" />,
  'priority-high': <path d="M7 14.5l5-5 5 5" />,
  'priority-critical': <path d="M7 12l5-5 5 5M7 17.5l5-5 5 5" />,
  // sidebar panel with an arrow: points left to collapse, right to expand
  'sidebar-collapse': (
    <>
      <rect x="3.75" y="4.25" width="16.5" height="15.5" rx="2.5" />
      <path d="M9.25 4.25v15.5M15.75 9.5l-2.5 2.5 2.5 2.5" />
    </>
  ),
  'sidebar-expand': (
    <>
      <rect x="3.75" y="4.25" width="16.5" height="15.5" rx="2.5" />
      <path d="M9.25 4.25v15.5M13.25 9.5l2.5 2.5-2.5 2.5" />
    </>
  ),
  'chevron-up': <path d="M6.5 14.5L12 9l5.5 5.5" />,
  'chevron-right': <path d="M9.5 6.5l5.5 5.5-5.5 5.5" />,
  'chevron-left': <path d="M14.5 6.5L9 12l5.5 5.5" />,
  'arrow-right': <path d="M4.75 12h14.5M13.5 6.25L19.25 12l-5.75 5.75" />,
  close: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  menu: <path d="M4 6.75h16M4 12h16M4 17.25h16" />,
  'more-vertical': (
    <>
      {dot(12, 5.5, 1.4)}
      {dot(12, 12, 1.4)}
      {dot(12, 18.5, 1.4)}
    </>
  ),
  logout: (
    <>
      <path d="M14.25 8V5.75a2 2 0 0 0-2-2h-6.5a2 2 0 0 0-2 2v12.5a2 2 0 0 0 2 2h6.5a2 2 0 0 0 2-2V16" />
      <path d="M10 12h10.25M17 8.75L20.25 12 17 15.25" />
    </>
  ),

  // sections
  dashboard: (
    <>
      <rect x="3.75" y="3.75" width="7" height="8" rx="2" />
      <rect x="13.25" y="3.75" width="7" height="5" rx="2" />
      <rect x="13.25" y="11.25" width="7" height="9" rx="2" />
      <rect x="3.75" y="14.25" width="7" height="6" rx="2" />
    </>
  ),
  building: (
    <>
      <path d="M5 20.25V5.75a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v14.5" />
      <path d="M16 9.25h1.25a2 2 0 0 1 2 2v9M3.5 20.25h17" />
      <path d="M8.5 7.75h1M12 7.75h1M8.5 11.25h1M12 11.25h1M9.25 20.25v-4h3.5v4" />
    </>
  ),
  landmark: (
    <>
      <path d="M3.75 9L12 4.25 20.25 9H3.75z" />
      <path d="M6.5 9v8.25M10 9v8.25M14 9v8.25M17.5 9v8.25M3.75 20h16.5" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8.5" r="3.25" />
      <path d="M3 19.5c.75-3.1 3.1-5 6-5s5.25 1.9 6 5" />
      <path d="M15.5 5.6a3.25 3.25 0 0 1 0 5.8M17.5 14.8c1.8.6 3 2.2 3.5 4.7" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.75" />
      <path d="M4.75 20c.9-3.6 3.8-5.75 7.25-5.75S18.35 16.4 19.25 20" />
    </>
  ),
  'user-plus': (
    <>
      <circle cx="10" cy="8" r="3.75" />
      <path d="M3.5 20c.9-3.6 3.6-5.75 6.5-5.75 1.6 0 3 .5 4.2 1.5" />
      <path d="M18.5 14v6M15.5 17h6" />
    </>
  ),
  'user-shield': (
    <>
      <circle cx="9.5" cy="8" r="3.5" />
      <path d="M3.5 19.5c.8-3.2 3.2-5.25 6-5.25 1.2 0 2.3.3 3.2.9" />
      <path d="M18 12.75l3 1.25v2.4c0 2-1.3 3.4-3 4.1-1.7-.7-3-2.1-3-4.1V14z" />
    </>
  ),
  citizens: (
    <>
      <rect x="3.25" y="5" width="17.5" height="14" rx="2.5" />
      <circle cx="9" cy="10.75" r="2.25" />
      <path d="M5.75 16c.5-1.6 1.75-2.5 3.25-2.5s2.75.9 3.25 2.5M14.75 10h3M14.75 13.5h3" />
    </>
  ),
  'book-open': (
    <>
      <path d="M12 6.75c-1.7-1.4-4-2.25-6.75-2.25H3.75v13.5h1.5c2.75 0 5.05.85 6.75 2.25" />
      <path d="M12 6.75c1.7-1.4 4-2.25 6.75-2.25h1.5v13.5h-1.5c-2.75 0-5.05.85-6.75 2.25z" />
      <path d="M12 6.75V20.25" />
    </>
  ),
  'chart-pie': (
    <>
      <path d="M12 3.75a8.25 8.25 0 1 0 8.25 8.25H12z" />
      <path d="M15 3.3a8.3 8.3 0 0 1 5.7 5.7H15z" />
    </>
  ),
  'chart-bar': (
    <>
      <path d="M4 20.25h16" />
      <rect x="5.5" y="12" width="3" height="5.75" rx="1" />
      <rect x="10.5" y="7.5" width="3" height="10.25" rx="1" />
      <rect x="15.5" y="4" width="3" height="13.75" rx="1" />
    </>
  ),
  feedback: (
    <>
      <path d="M6.75 3.75h10.5a2.75 2.75 0 0 1 2.75 2.75v7a2.75 2.75 0 0 1-2.75 2.75H10.5l-4.75 4v-4A2.75 2.75 0 0 1 4 13.5v-7a2.75 2.75 0 0 1 2.75-2.75z" />
      <path d="M12 7.5v3.25" />
      {dot(12, 13.25, 1)}
    </>
  ),
  chat: (
    <>
      <path d="M6.75 3.75h10.5a2.75 2.75 0 0 1 2.75 2.75v7a2.75 2.75 0 0 1-2.75 2.75H10.5l-4.75 4v-4A2.75 2.75 0 0 1 4 13.5v-7a2.75 2.75 0 0 1 2.75-2.75z" />
      {dot(8.5, 10)}
      {dot(12, 10)}
      {dot(15.5, 10)}
    </>
  ),
  report: (
    <>
      {docOutline}
      <path d="M12 10.75v3.5" />
      {dot(12, 16.9, 1)}
    </>
  ),
  sliders: (
    <>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </>
  ),
  bell: (
    <>
      <path d="M6.25 10a5.75 5.75 0 0 1 11.5 0v3.6l1.5 2.6a.75.75 0 0 1-.65 1.15H5.4a.75.75 0 0 1-.65-1.15l1.5-2.6z" />
      <path d="M9.75 19.75a2.5 2.5 0 0 0 4.5 0" />
    </>
  ),
  megaphone: (
    <>
      <path d="M4 10v4a1 1 0 0 0 1 1h2.5l7.75 4.5V4.5L7.5 9H5a1 1 0 0 0-1 1z" />
      <path d="M18.5 9a4 4 0 0 1 0 6M8 15l1 4.5" />
    </>
  ),
  settings: (
    <>
      <path d="M12 2.75l1.6 2.1 2.6-.5.9 2.5 2.5.9-.5 2.6 2.15 1.65-2.15 1.6.5 2.6-2.5.9-.9 2.5-2.6-.5-1.6 2.15-1.6-2.15-2.6.5-.9-2.5-2.5-.9.5-2.6L2.75 12l2.15-1.6-.5-2.6 2.5-.9.9-2.5 2.6.5z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),

  // actions
  plus: <path d="M12 5.5v13M5.5 12h13" />,
  'plus-square': (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
      <path d="M12 8.5v7M8.5 12h7" />
    </>
  ),
  edit: (
    <>
      <path d="M4.75 19.25l1-4.25L15.6 5.15a2 2 0 0 1 2.85 0l.4.4a2 2 0 0 1 0 2.85L9 18.25z" />
      <path d="M13.75 7l3.25 3.25M13 19.25h6.25" />
    </>
  ),
  trash: (
    <>
      <path d="M4.5 6.75h15M9.5 6.75V5.25a1.5 1.5 0 0 1 1.5-1.5h2a1.5 1.5 0 0 1 1.5 1.5v1.5" />
      <path d="M6.5 6.75l.8 12a1.75 1.75 0 0 0 1.75 1.5h5.9a1.75 1.75 0 0 0 1.75-1.5l.8-12M10.25 11v5M13.75 11v5" />
    </>
  ),
  eye: (
    <>
      <path d="M2.75 12S6.25 5.5 12 5.5 21.25 12 21.25 12 17.75 18.5 12 18.5 2.75 12 2.75 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  'eye-off': (
    <>
      <path d="M3.5 3.5l17 17" />
      <path d="M10.6 6.1A9.6 9.6 0 0 1 12 6c5.75 0 9.25 6 9.25 6a16.5 16.5 0 0 1-2.6 3.3" />
      <path d="M6.4 7.9C4 9.6 2.75 12 2.75 12S6.25 18 12 18a9 9 0 0 0 4.1-1M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </>
  ),
  search: (
    <>
      <circle cx="10.75" cy="10.75" r="6.25" />
      <path d="M15.5 15.5l4.75 4.75" />
    </>
  ),
  filter: <path d="M4.25 5.25h15.5l-6 7.25v5.75l-3.5 1.75v-7.5z" />,
  sort: <path d="M7.5 19V5M4.25 8.25L7.5 5l3.25 3.25M16.5 5v14M13.25 15.75L16.5 19l3.25-3.25" />,
  'sort-asc': <path d="M4.5 6.5h8M4.5 11.5h6M4.5 16.5h4M17.5 18.5V5.5M14.5 8.5l3-3 3 3" />,
  'sort-desc': <path d="M4.5 6.5h8M4.5 11.5h6M4.5 16.5h4M17.5 5.5v13M14.5 15.5l3 3 3-3" />,
  upload: (
    <>
      <path d="M12 15.25V4.5M7.75 8.5L12 4.25l4.25 4.25" />
      {tray}
    </>
  ),
  download: (
    <>
      <path d="M12 4.25V15M7.75 10.75L12 15l4.25-4.25" />
      {tray}
    </>
  ),
  export: (
    <>
      {docOutline}
      <path d="M12 10.75v6M9.5 14.5L12 17l2.5-2.5" />
    </>
  ),
  refresh: (
    <>
      <path d="M19.25 4.75V9H15M4.75 19.25V15H9" />
      <path d="M18.7 9A7.25 7.25 0 0 0 5.4 8.4M5.3 15a7.25 7.25 0 0 0 13.3.6" />
    </>
  ),
  play: <path d="M8 5.75v12.5a.75.75 0 0 0 1.15.63l9.6-6.25a.75.75 0 0 0 0-1.26L9.15 5.12A.75.75 0 0 0 8 5.75z" fill="currentColor" />,
  pause: (
    <>
      <rect x="6.75" y="5" width="3.5" height="14" rx="1" fill="currentColor" />
      <rect x="13.75" y="5" width="3.5" height="14" rx="1" fill="currentColor" />
    </>
  ),
  star: <path d="M12 3.6l2.6 5.3 5.85.85-4.23 4.12 1 5.83L12 16.95 6.78 19.7l1-5.83L3.55 9.75l5.85-.85z" fill="currentColor" />,

  // content
  'file-text': (
    <>
      {docOutline}
      <path d="M9 12.5h6M9 16h4" />
    </>
  ),
  clipboard: (
    <>
      <rect x="5.25" y="5" width="13.5" height="15.75" rx="2.25" />
      <rect x="9" y="3.25" width="6" height="3.5" rx="1" />
      <path d="M9 12h6M9 15.5h4" />
    </>
  ),
  image: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
      <circle cx="9" cy="9.75" r="1.6" />
      <path d="M20.5 15.5l-4.2-4.2a1.5 1.5 0 0 0-2.1 0L6 19.5" />
    </>
  ),
  camera: (
    <>
      <path d="M4.75 8.25a2 2 0 0 1 2-2h1.6l1.2-2h4.9l1.2 2h1.6a2 2 0 0 1 2 2v9.5a2 2 0 0 1-2 2H6.75a2 2 0 0 1-2-2z" />
      <circle cx="12" cy="12.75" r="3.25" />
    </>
  ),
  video: (
    <>
      <rect x="3.25" y="6" width="12.5" height="12" rx="2.5" />
      <path d="M15.75 10.25l5-2.75v9l-5-2.75" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="3.25" width="6" height="11" rx="3" />
      <path d="M5.75 11a6.25 6.25 0 0 0 12.5 0M12 17.25v3.5" />
    </>
  ),
  empty: (
    <>
      <path d="M3.75 13.5l2.4-7.2A2 2 0 0 1 8.05 5h7.9a2 2 0 0 1 1.9 1.3l2.4 7.2" />
      <path d="M3.75 13.5v4.25a2 2 0 0 0 2 2h12.5a2 2 0 0 0 2-2V13.5h-4.5l-1.25 2.25h-4.5L8.75 13.5z" />
    </>
  ),
  type: <path d="M5 6.75v-2h14v2M12 4.75v14.5M9.5 19.25h5" />,

  // places & contact
  home: (
    <>
      <path d="M4 10.5L12 4l8 6.5" />
      <path d="M6 9v9.25A1.75 1.75 0 0 0 7.75 20h8.5A1.75 1.75 0 0 0 18 18.25V9M10 20v-5h4v5" />
    </>
  ),
  map: (
    <>
      <path d="M3.75 6.5l5-2.25 6.5 2.5 5-2.25v13l-5 2.25-6.5-2.5-5 2.25z" />
      <path d="M8.75 4.25v13M15.25 6.75v13" />
    </>
  ),
  'map-pin': (
    <>
      <path d="M12 20.75s-6.25-5.4-6.25-10.5a6.25 6.25 0 0 1 12.5 0c0 5.1-6.25 10.5-6.25 10.5z" />
      <circle cx="12" cy="10.25" r="2.25" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3.75" y="7.25" width="16.5" height="12.5" rx="2.5" />
      <path d="M9 7.25V5.5a1.75 1.75 0 0 1 1.75-1.75h2.5A1.75 1.75 0 0 1 15 5.5v1.75M3.75 12.5h16.5" />
    </>
  ),
  flag: (
    <>
      <path d="M5.25 21V4.5" />
      <path d="M5.25 4.75h11.6a.75.75 0 0 1 .6 1.2L15.25 9l2.2 3.05a.75.75 0 0 1-.6 1.2H5.25" />
    </>
  ),
  phone: (
    <path d="M8.3 3.75H6a2 2 0 0 0-2 2.15A15.75 15.75 0 0 0 18.1 20a2 2 0 0 0 2.15-2v-2.3a1.5 1.5 0 0 0-1.05-1.43l-2.6-.82a1.5 1.5 0 0 0-1.55.37l-1.05 1.05a11.5 11.5 0 0 1-4.85-4.85l1.05-1.05a1.5 1.5 0 0 0 .37-1.55l-.82-2.6A1.5 1.5 0 0 0 8.3 3.75z" />
  ),
  mail: (
    <>
      <rect x="3.25" y="5.25" width="17.5" height="13.5" rx="2.5" />
      <path d="M4 7l8 5.75L20 7" />
    </>
  ),
  monitor: (
    <>
      <rect x="3.25" y="4.25" width="17.5" height="12" rx="2" />
      <path d="M8.5 20.25h7M12 16.25v4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.75" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  calendar: calendarBase,
  'calendar-check': (
    <>
      {calendarBase}
      <path d="M9.25 15l1.9 1.9 3.6-3.65" />
    </>
  ),
  lock: (
    <>
      <rect x="4.75" y="10.25" width="14.5" height="10" rx="2.5" />
      <path d="M8 10.25V7.5a4 4 0 0 1 8 0v2.75M12 14.25v2" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="15.5" r="4.25" />
      <path d="M11 12.5l8.75-8.75M16.5 7l2.5 2.5M14.5 9l1.75 1.75" />
    </>
  ),
  scale: (
    <>
      <path d="M12 4v16M8 20h8M5.5 7.25h13" />
      <path d="M5.5 7.25L3 13a3 3 0 0 0 5 0zM18.5 7.25L16 13a3 3 0 0 0 5 0z" />
    </>
  ),
  // Accessibility features
  wheelchair: (
    <>
      <circle cx="10" cy="4.5" r="1.75" />
      <path d="M10 7.5v6h5.5l2.25 5" />
      <path d="M10 10.5h5" />
      <path d="M7.25 11.25a5 5 0 1 0 7.5 5.25" />
    </>
  ),
  ear: (
    <>
      <path d="M7 9.5a5 5 0 0 1 10 0c0 2.5-1.5 3.5-2.5 4.75-.9 1.1-.75 2.25-1.5 3.5A2.75 2.75 0 0 1 8 16.5" />
      <path d="M10 10a2 2 0 0 1 4 0c0 1-.75 1.5-1.5 2" />
    </>
  ),
  braille: (
    <>
      {dot(8, 6, 1.6)}
      {dot(8, 12, 1.6)}
      {dot(16, 6, 1.6)}
      {dot(16, 18, 1.6)}
      <circle cx="16" cy="12" r="1.6" />
      <circle cx="8" cy="18" r="1.6" />
    </>
  ),
  elevator: (
    <>
      <rect x="4" y="3.5" width="16" height="17" rx="2" />
      <path d="M12 3.5v17" />
      <path d="M6.75 10L8.25 8.25 9.75 10M6.75 14l1.5 1.75L9.75 14" />
    </>
  ),
  restroom: (
    <>
      <circle cx="7" cy="5" r="1.5" />
      <circle cx="17" cy="5" r="1.5" />
      <path d="M5 9h4v5H8v6H6v-6H5zM12 3.5v17" />
      <path d="M15.5 9h3l1.5 6h-1.75v5h-2.5v-5H14z" />
    </>
  ),
  parking: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M10 16.5v-9h3a2.75 2.75 0 0 1 0 5.5h-3" />
    </>
  ),
  bus: (
    <>
      <rect x="5" y="3.5" width="14" height="14" rx="2.5" />
      <path d="M5 11h14M8 17.5V20M16 17.5V20M9 3.5v0" />
      {dot(8.5, 14.25)}
      {dot(15.5, 14.25)}
    </>
  ),
  'hand-helping': (
    <>
      <path d="M3.5 14.5l3-2.5h4l3.5 1.25a1.5 1.5 0 0 1-1 2.75H10" />
      <path d="M3.5 19.5l3-1.5 6 1 7-4.5a1.6 1.6 0 0 0-2-2.5L14 13.5" />
      <path d="M15.5 4.5a2 2 0 0 1 3 2.6L16 9.5l-2.5-2.4a2 2 0 0 1 2-2.6z" />
    </>
  ),
};

export default function Icon({ name, className = 'h-5 w-5', strokeWidth = 1.75, ...rest }) {
  const glyph = ICONS[name];
  if (!glyph) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...rest}
    >
      {glyph}
    </svg>
  );
}

// File-type icons for guides and uploads: a page with a coloured label.
const FILE_TYPES = {
  pdf: { label: 'PDF', color: '#D93025' },
  doc: { label: 'DOC', color: '#2B5FD9' },
  xls: { label: 'XLS', color: '#1E8E3E' },
  ppt: { label: 'PPT', color: '#E8710A' },
  file: { label: '', color: '#5F6B7A' },
};

export function fileTypeFromPath(path = '') {
  const ext = String(path).split('?')[0].split('.').pop().toLowerCase();
  if (ext === 'pdf') return 'pdf';
  if (ext === 'doc' || ext === 'docx') return 'doc';
  if (ext === 'xls' || ext === 'xlsx' || ext === 'csv') return 'xls';
  if (ext === 'ppt' || ext === 'pptx') return 'ppt';
  return 'file';
}

export function FileTypeIcon({ type = 'file', className = 'h-8 w-8' }) {
  const { label, color } = FILE_TYPES[type] || FILE_TYPES.file;
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" className={className}>
      <path d="M8 2.75h11.25L26 9.5v17.75A2 2 0 0 1 24 29.25H8a2 2 0 0 1-2-2V4.75a2 2 0 0 1 2-2z" fill="#fff" stroke="#D5DAE1" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M19.25 2.75V7.5a2 2 0 0 0 2 2H26" fill="none" stroke="#D5DAE1" strokeWidth="1.5" strokeLinejoin="round" />
      {label ? (
        <>
          <rect x="2.5" y="15" width="20" height="9.5" rx="2" fill={color} />
          <text x="12.5" y="21.9" textAnchor="middle" fontSize="6.6" fontWeight="700" fill="#fff" fontFamily="'Google Sans', system-ui, sans-serif" letterSpacing="0.3">{label}</text>
        </>
      ) : (
        <path d="M10.5 15.5h11M10.5 19.5h11M10.5 23.5h7" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      )}
    </svg>
  );
}
