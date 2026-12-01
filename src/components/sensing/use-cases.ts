/* The thirteen industries on the home page, with every word the industries viewer shows, in one file to review.
   Industry names are the owner's, verbatim. The rest is new copy: qualitative, no figures, and for the three that
   involve people (airport security, in-store security, medical) only monitoring and alerting, never who or why.
   Imported by the server-rendered section and by the viewer; nothing here imports three. */

export type SectorSlug = "utilities" | "transport" | "industry" | "land" | "buildings";

export type Sense = "Sound" | "Vision" | "Heat" | "Radio" | "Vibration";

export type UseCaseSlug =
  | "water"
  | "oil-gas"
  | "rail"
  | "ports"
  | "airport"
  | "manufacturing"
  | "mining"
  | "construction"
  | "agriculture"
  | "wildfire"
  | "buildings"
  | "in-store"
  | "medical";

export type UseCase = {
  slug: UseCaseSlug;
  /** The owner's name for the industry, verbatim. */
  name: string;
  sector: SectorSlug;
  senses: Sense[];
  /** Two sentences: what the node does there, and what happens when it notices something. */
  text: string;
  /** The tag shown over the scene when the alert is sent. */
  alert: string;
  /** Whether a scene exists yet (the rest show their words and a still). */
  scene: boolean;
};

export const SECTORS: { slug: SectorSlug; name: string }[] = [
  { slug: "utilities", name: "Utilities and energy" },
  { slug: "transport", name: "Transport and logistics" },
  { slug: "industry", name: "Industry and sites" },
  { slug: "land", name: "Land and environment" },
  { slug: "buildings", name: "Buildings, retail and care" },
];

export const USE_CASES: UseCase[] = [
  {
    slug: "water",
    name: "Water utilities and pipe monitoring",
    sector: "utilities",
    senses: ["Sound"],
    text: "A node clamped to a buried main listens to the pipe all day and night. When a leak starts, it hears it and says where, so the crew digs once instead of searching.",
    alert: "Leak located. Crew alerted.",
    scene: true,
  },
  {
    slug: "oil-gas",
    name: "Oil, gas and petrochemical leak detection",
    sector: "utilities",
    senses: ["Heat", "Sound"],
    text: "Nodes along a pipe rack watch for heat and listen for the hiss of escaping gas. A leak at a flange raises the alert, and the plant's own systems can close the valve.",
    alert: "Gas leak at a flange. Valve closing.",
    scene: true,
  },
  {
    slug: "rail",
    name: "Railway track monitoring",
    sector: "transport",
    senses: ["Vibration"],
    text: "A node on the rail feels every train that passes. When one passage feels wrong, it flags that stretch of track for inspection.",
    alert: "Rail fault flagged for inspection.",
    scene: true,
  },
  {
    slug: "ports",
    name: "Ports and shipping container monitoring",
    sector: "transport",
    senses: ["Vibration", "Heat", "Radio"],
    text: "Nodes on containers feel a door open and watch the temperature of refrigerated boxes. A container that is opened, or starts to warm, is flagged to the yard.",
    alert: "Container flagged to the yard.",
    scene: false,
  },
  {
    slug: "airport",
    name: "Airport security",
    sector: "transport",
    senses: ["Vibration", "Radio"],
    text: "Nodes on the perimeter fence feel it being climbed or cut, and listen for the radio of a drone. The control room is told where, and nothing else.",
    alert: "Perimeter disturbance. Control room alerted.",
    scene: false,
  },
  {
    slug: "manufacturing",
    name: "Manufacturing machinery health",
    sector: "industry",
    senses: ["Vibration", "Sound"],
    text: "A node on a motor learns how it runs when it is healthy. When a bearing starts to wear, the vibration changes, and the machine is booked for service before it stops on its own.",
    alert: "Bearing wear. Service booked.",
    scene: true,
  },
  {
    slug: "mining",
    name: "Mining",
    sector: "industry",
    senses: ["Vibration", "Sound"],
    text: "Nodes on tunnel walls feel the rock and listen for change. If the ground starts to move, the alert reaches people underground and on the surface.",
    alert: "Ground movement. Evacuation alert.",
    scene: false,
  },
  {
    slug: "construction",
    name: "Construction",
    sector: "industry",
    senses: ["Vibration", "Vision"],
    text: "Nodes on cranes and excavations feel tilt and strain and watch the exclusion zones. When something shifts, or a zone is entered, the site is told.",
    alert: "Site alert raised.",
    scene: false,
  },
  {
    slug: "agriculture",
    name: "Agriculture",
    sector: "land",
    senses: ["Heat", "Sound"],
    text: "Nodes across a field watch the crop through the season. When one block starts to dry out, its irrigation valve opens, and only that one.",
    alert: "Block drying. Valve opening.",
    scene: false,
  },
  {
    slug: "wildfire",
    name: "Environmental and wildfire monitoring",
    sector: "land",
    senses: ["Heat", "Vision"],
    text: "Nodes on a ridge watch for heat and smoke through the night, on solar power where there is no cable. A new fire is reported with its bearing, so crews hear of it early.",
    alert: "Smoke and heat. Bearing sent.",
    scene: true,
  },
  {
    slug: "buildings",
    name: "Smart buildings and facilities management",
    sector: "buildings",
    senses: ["Sound", "Heat"],
    text: "Nodes in plant rooms and under sinks listen for failing fans and watch for leaks. Facilities hear about a fault before the people in the building do.",
    alert: "Fault found. Facilities alerted.",
    scene: false,
  },
  {
    slug: "in-store",
    name: "In-store security",
    sector: "buildings",
    senses: ["Sound", "Vision"],
    text: "Nodes on shelves notice when stock is disturbed out of hours, or glass breaks. Staff get a message about what happened, not about who.",
    alert: "Shelf disturbed. Staff alerted.",
    scene: false,
  },
  {
    slug: "medical",
    name: "Medical",
    sector: "buildings",
    senses: ["Sound", "Vibration"],
    text: "Beside a bed, a node notices a fall or a change in breathing and calls a nurse. It sends an alert, not a diagnosis.",
    alert: "Nurse called.",
    scene: false,
  },
];

export const posterFor = (slug: UseCaseSlug) => `/images/sensing/${slug}.webp`;
