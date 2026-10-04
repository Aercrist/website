const ICONS = {
  die: (
    <>
      <rect x="6.5" y="6.5" width="11" height="11" />
      <path d="M6.5 10h-2M6.5 14h-2M17.5 10h2M17.5 14h2M10 6.5v-2M14 6.5v-2M10 17.5v2M14 17.5v2" />
    </>
  ),
  board: (
    <>
      <rect x="4.5" y="4.5" width="15" height="15" />
      <path d="M9 4.5v15M15 4.5v15M4.5 9h15M4.5 15h15" />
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
  machine: (
    <>
      <rect x="4.5" y="7.5" width="15" height="11" />
      <path d="M8 7.5V5.5h8v2" />
    </>
  ),
  battery: (
    <>
      <rect x="4.5" y="8" width="13" height="8" />
      <path d="M17.5 10.5h2v3h-2" />
      <path d="M8 10.5v3M12 10.5v3" />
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
  eye: <path d="M3.5 12h4l4.5-6 4.5 12 4-6H20.5" />,
  compass: (
    <>
      <rect x="4.5" y="4.5" width="15" height="15" />
      <path d="M12 7v10M7 12h10M12 12l3-3" />
    </>
  ),
  wave: <path d="M6 16V8M12 19V5M18 16V8" />,
  radio: (
    <>
      <rect x="8" y="8" width="8" height="8" />
      <path d="M5 5l14 14M19 5L5 19" />
    </>
  ),
  heat: (
    <>
      <rect x="7" y="7" width="10" height="10" />
      <rect x="10" y="10" width="4" height="4" />
    </>
  ),
  pulse: <path d="M3 12h4l2-6 4 12 2-6h6" />,
  plane: <path d="M4 14h16M12 4v16M7 9l5-5 5 5" />,
  car: (
    <>
      <rect x="3.5" y="10" width="17" height="6" />
      <path d="M7 10V8h10v2M7 16v2M17 16v2" />
    </>
  ),
  cog: (
    <>
      <rect x="8" y="8" width="8" height="8" />
      <path d="M12 4.5v3.5M12 16v3.5M4.5 12h3.5M16 12h3.5" />
    </>
  ),
  plant: <path d="M12 20V10M12 14c0-4 4-6 6-6M12 12c0-3-4-5-6-5" />,
  grip: (
    <>
      <rect x="7" y="4.5" width="10" height="15" />
      <path d="M7 9h10M7 13h10M7 17h10" />
    </>
  ),
  flame: <path d="M12 20V6M7 16l5-10 5 10" />,
  hull: <path d="M4 10h16v4l-8 5-8-5z" />,
  pick: <path d="M5 19L19 5M9 5h10v10" />,
  ear: <path d="M8 8h6v8H8M14 10h3v4h-3" />,
  building: (
    <>
      <rect x="5" y="5" width="14" height="15" />
      <path d="M9 5v15M15 5v15M5 10h14M5 15h14" />
    </>
  ),
  bolt: <path d="M13 4L7 13h5l-1 7 6-9h-5z" />,
  span: <path d="M4 18V8h4v10M16 18V8h4v10M4 12h16" />,
  crate: (
    <>
      <rect x="4.5" y="7" width="15" height="11" />
      <path d="M4.5 7l7.5-3 7.5 3M12 4v14" />
    </>
  ),
  rubble: (
    <>
      <rect x="4" y="14" width="6" height="5" />
      <rect x="11" y="10" width="5" height="9" />
      <rect x="17" y="13" width="3" height="6" />
    </>
  ),
  orbit: (
    <>
      <rect x="10" y="10" width="4" height="4" />
      <path d="M4 8h16M4 16h16" />
    </>
  ),
  shield: <path d="M12 3.5l8 3.5v6c0 5-8 8-8 8s-8-3-8-8V7z" />,
  run: <path d="M6 8l6 4-6 4M12 8l6 4-6 4" />,
  tag: (
    <>
      <rect x="4.5" y="7" width="11" height="10" />
      <path d="M15.5 10l4 2-4 2" />
    </>
  ),
  shelf: <path d="M4 8h16M4 12h16M4 16h16M6 8v8M18 8v8" />,
  mail: (
    <>
      <rect x="3.5" y="6.5" width="17" height="11" />
      <path d="M3.5 6.5L12 13l8.5-6.5" />
    </>
  ),
} as const;

export type MarkName = keyof typeof ICONS;

export const USE_MARKS: Record<string, MarkName> = {
  "drone-isr": "eye",
  "drone-nav": "compass",
  "drone-cuas": "radio",
  "drone-inspect": "heat",
  "drone-ag": "plant",
  medical: "pulse",
  aerospace: "plane",
  auto: "car",
  industrial: "cog",
  ag: "plant",
  prosthetics: "grip",
  environment: "flame",
  maritime: "hull",
  mining: "pick",
  consumer: "ear",
  buildings: "building",
  energy: "bolt",
  infra: "span",
  logistics: "crate",
  disaster: "rubble",
  space: "orbit",
  security: "shield",
  sports: "run",
  livestock: "tag",
  retail: "shelf",
};

export const MODALITY_MARKS: Record<string, MarkName> = {
  Light: "eye",
  Thermal: "heat",
  Environment: "flame",
  Ranging: "compass",
  Acoustic: "wave",
  Vibration: "pulse",
  Inertial: "compass",
  Mechanical: "cog",
  RF: "radio",
  Network: "packet",
  Chemical: "plant",
};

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
