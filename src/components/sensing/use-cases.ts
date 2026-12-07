/* The four commercial verticals on the Sensing & Autonomy page, with every word the viewer shows, in one file to
   review. Each use case is two sentences: what the node does there, and what happens when it notices something.
   Imported by the server-rendered section and by the viewer; nothing here imports three. */

export type SectorSlug = "energy" | "mining" | "autonomy" | "perimeters";

export type Sense = "Sound" | "Vision" | "Heat" | "Radio" | "Vibration" | "Motion";

export type UseCaseSlug =
  | "water"
  | "oil-gas"
  | "substation"
  | "mining"
  | "manufacturing"
  | "construction"
  | "autonomy"
  | "rail"
  | "ports"
  | "perimeter"
  | "wildfire";

export type UseCase = {
  slug: UseCaseSlug;
  name: string;
  sector: SectorSlug;
  senses: Sense[];
  /** Two sentences: what the node does there, and what happens when it notices something. */
  text: string;
  /** The tag shown over the scene when the alert is sent. */
  alert: string;
  /** Whether a scene exists (the rest show their words and a still). */
  scene: boolean;
};

export const SECTORS: { slug: SectorSlug; name: string; line: string }[] = [
  {
    slug: "energy",
    name: "Energy, utilities and pipelines",
    line: "Leak localization, substation fault and arc monitoring, months on solar with zero cabling.",
  },
  {
    slug: "mining",
    name: "Mining, heavy industry and machine diagnostics",
    line: "Bearing, drill and rock-mass anomalies, with vision that holds up in glare and dust.",
  },
  {
    slug: "autonomy",
    name: "Autonomous robots and driverless platforms",
    line: "Sub-100 mW onboard perception and control policies that keep working when the link drops.",
  },
  {
    slug: "perimeters",
    name: "Critical perimeters, ports, rail and wildfire corridors",
    line: "Wide-area passive acoustic triangulation, with high-dynamic-range vision cued only on an event.",
  },
];

export const USE_CASES: UseCase[] = [
  {
    slug: "water",
    name: "Pipeline leak localization",
    sector: "energy",
    senses: ["Sound", "Vibration"],
    text: "Nodes clamped to a buried main listen to the pipe wall day and night and cross-correlate the acoustic and ultrasonic signature between them. When a leak opens, they place it to a stretch of pipe, so the crew digs once.",
    alert: "Leak located. Crew dispatched.",
    scene: true,
  },
  {
    slug: "oil-gas",
    name: "Gas and process leak detection",
    sector: "energy",
    senses: ["Heat", "Sound"],
    text: "Nodes along a pipe rack hold a thermal baseline and listen for the ultrasonic hiss of escaping gas. A leak at a flange raises a located event, and the plant's own control system can close the valve.",
    alert: "Gas leak at a flange. Valve closing.",
    scene: true,
  },
  {
    slug: "substation",
    name: "Substation and grid fault monitoring",
    sector: "energy",
    senses: ["Sound", "Heat", "Radio"],
    text: "A node on its own post, powered by a palm-sized solar panel, listens for partial discharge and arcing and watches bushing temperatures. A developing fault is located and reported to the grid operator before it becomes an outage.",
    alert: "Partial discharge. Operator alerted.",
    scene: true,
  },
  {
    slug: "mining",
    name: "Rock-mass and ground movement",
    sector: "mining",
    senses: ["Vibration", "Sound"],
    text: "Nodes bolted to tunnel walls feel the rock and listen for the micro-fracturing that comes before a fall. If the ground starts to move, the alert reaches people underground and on the surface in the same second.",
    alert: "Ground movement. Evacuation alert.",
    scene: true,
  },
  {
    slug: "manufacturing",
    name: "Bearing, drive and drill diagnostics",
    sector: "mining",
    senses: ["Vibration", "Sound"],
    text: "A node on a gearbox learns the vibration spectrum of a healthy machine on the chip. When a bearing starts to wear, the spectrum shifts, and the machine is booked for service before it stops on its own.",
    alert: "Bearing wear. Service booked.",
    scene: true,
  },
  {
    slug: "construction",
    name: "Heavy plant and excavation zones",
    sector: "mining",
    senses: ["Vibration", "Vision"],
    text: "Nodes on cranes, haul roads and excavations feel tilt and strain, and event vision watches exclusion zones through glare and dust. When a load shifts or a zone is entered, the site is told.",
    alert: "Zone breach. Site alerted.",
    scene: true,
  },
  {
    slug: "autonomy",
    name: "Driverless haul and site vehicles",
    sector: "autonomy",
    senses: ["Vision", "Sound", "Motion"],
    text: "The sensor-processor rides on the vehicle: visual-inertial perception and acoustic obstacle detection at under 100 mW, with a control policy distilled from expert telemetry running on the chip. An obstacle on the track is avoided on board, whether or not the radio link is up.",
    alert: "Obstacle avoided. Event logged.",
    scene: true,
  },
  {
    slug: "rail",
    name: "Rail track and rolling stock",
    sector: "perimeters",
    senses: ["Vibration", "Sound"],
    text: "A node on the rail feels every train that passes and learns each axle's signature. When one passage feels wrong, it flags that stretch of track, and that train, for inspection.",
    alert: "Rail fault flagged for inspection.",
    scene: true,
  },
  {
    slug: "ports",
    name: "Ports, terminals and container yards",
    sector: "perimeters",
    senses: ["Vibration", "Heat", "Radio"],
    text: "Nodes on containers and yard cranes feel a door open and watch the temperature of refrigerated boxes. A container that is opened, or starts to warm, is flagged to the terminal system with its position.",
    alert: "Container flagged to the yard.",
    scene: true,
  },
  {
    slug: "perimeter",
    name: "Industrial yards and facility perimeters",
    sector: "perimeters",
    senses: ["Vibration", "Radio", "Sound"],
    text: "Nodes on the fence feel it being climbed or cut, and passive RF direction-finding places an unknown transmitter beyond it. The control room is told where, with a bearing, and nothing else.",
    alert: "Perimeter event. Bearing sent.",
    scene: true,
  },
  {
    slug: "wildfire",
    name: "Wildfire corridors and remote ridgelines",
    sector: "perimeters",
    senses: ["Heat", "Vision", "Sound"],
    text: "Nodes on a ridge watch for heat and smoke through the night on solar power, with no cable and no backhaul beyond a few bits an hour. A new ignition is reported with its bearing, so crews hear of it in minutes.",
    alert: "Ignition. Bearing sent.",
    scene: true,
  },
];

export const posterFor = (slug: UseCaseSlug) => `/images/sensing/${slug}.webp`;
