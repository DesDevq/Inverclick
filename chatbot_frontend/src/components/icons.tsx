const base = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function IconChat() {
  return (
    <svg {...base} width={26} height={26}>
      <path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-5.4A8 8 0 1 1 21 12z" />
    </svg>
  );
}

export function IconExpand() {
  return (
    <svg {...base}>
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
    </svg>
  );
}

export function IconMinimize() {
  return (
    <svg {...base}>
      <path d="M14 10l7-7M10 14l-7 7M20 10h-6V4M4 14h6v6" />
    </svg>
  );
}

export function IconClose() {
  return (
    <svg {...base}>
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

export function IconImage() {
  return (
    <svg {...base}>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <circle cx="9" cy="9" r="1.6" />
      <path d="M21 15l-5-5L5 21" />
    </svg>
  );
}

export function IconSend() {
  return (
    <svg {...base}>
      <path d="M12 19V5M5 12l7-7 7 7" />
    </svg>
  );
}