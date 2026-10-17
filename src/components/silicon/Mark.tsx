const ICONS = {
  die: (
    <>
      <rect x="6.5" y="6.5" width="11" height="11" />
      <path d="M6.5 10h-2M6.5 14h-2M17.5 10h2M17.5 14h2M10 6.5v-2M14 6.5v-2M10 17.5v2M14 17.5v2" />
    </>
  ),
  dots: (
    <>
      <rect x="5" y="5" width="2.5" height="2.5" />
      <rect x="10.75" y="5" width="2.5" height="2.5" />
      <rect x="16.5" y="5" width="2.5" height="2.5" />
      <rect x="5" y="10.75" width="2.5" height="2.5" />
      <rect x="10.75" y="10.75" width="2.5" height="2.5" />
      <rect x="16.5" y="10.75" width="2.5" height="2.5" />
      <rect x="5" y="16.5" width="2.5" height="2.5" />
      <rect x="10.75" y="16.5" width="2.5" height="2.5" />
      <rect x="16.5" y="16.5" width="2.5" height="2.5" />
    </>
  ),
  packet: (
    <>
      <rect x="3.5" y="8" width="9" height="8" />
      <path d="M14 12h6M16.5 9.5L20 12l-3.5 2.5" />
    </>
  ),
  stack: (
    <>
      <rect x="5" y="14" width="14" height="4" />
      <rect x="6.5" y="10" width="11" height="4" />
      <rect x="8" y="6" width="8" height="4" />
    </>
  ),
  lock: (
    <>
      <rect x="5.5" y="10.5" width="13" height="9" />
      <path d="M8.5 10.5v-5h7v5M12 14v2.5" />
    </>
  ),
  attention: (
    <>
      <rect x="3.5" y="10.5" width="3" height="3" />
      <rect x="17.5" y="4.5" width="3" height="3" />
      <rect x="17.5" y="10.5" width="3" height="3" />
      <rect x="17.5" y="16.5" width="3" height="3" />
      <path d="M6.5 12l11-6M6.5 12h11M6.5 12l11 6" />
    </>
  ),
  context: (
    <>
      <rect x="3.5" y="8.5" width="17" height="7" />
      <path d="M7.75 8.5v7M12 8.5v7M16.25 8.5v7" />
    </>
  ),
  balance: (
    <>
      <path d="M12 4.5l8 14H4z" />
      <rect x="10.5" y="11.5" width="3" height="3" />
    </>
  ),
  spikes: <path d="M3.5 17h3.5l2-11 2 11h2l2-11 2 11h3.5" />,
  pipeline: (
    <>
      <rect x="3.5" y="5" width="9" height="3" />
      <rect x="7.5" y="10.5" width="9" height="3" />
      <rect x="11.5" y="16" width="9" height="3" />
    </>
  ),
} as const;

export type MarkName = keyof typeof ICONS;

export function Mark({
  name,
  className = "size-5",
}: {
  name: MarkName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
      aria-hidden
    >
      {ICONS[name]}
    </svg>
  );
}
