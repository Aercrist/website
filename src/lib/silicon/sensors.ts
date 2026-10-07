export type SensorFit = "Native" | "Needs front-end" | "Cut unless sparsified";
export type SensorRank = "core" | "possible" | "rare";

export type Sensor = {
  id: string;
  name: string;
  modality: string;
  iface: string;
  fit: SensorFit;
  blurb: string;
};

const CORE = new Set([
  "mic-array",
  "large-mic-array",
  "imu",
  "rf-passive",
  "rf-array",
  "thermal-array",
  "lwir",
]);

const RARE = new Set([
  "scan-lidar",
  "e-nose",
  "gnss-pvt",
  "fiber-das",
]);

export const SENSORS: Sensor[] = [
  {
    id: "lwir",
    name: "LWIR / uncooled thermal imager",
    modality: "Thermal",
    iface: "CSI-2 / SPI",
    fit: "Needs front-end",
    blurb: "A thermal imager. It finds people, engines and vehicles by temperature.",
  },
  {
    id: "thermal-array",
    name: "Thermal array / thermopile grid",
    modality: "Thermal",
    iface: "I2C / SPI",
    fit: "Native",
    blurb: "A low-cost heat grid that spots hot areas.",
  },
  {
    id: "temp-point",
    name: "Point temperature",
    modality: "Environment",
    iface: "I2C / analog",
    fit: "Native",
    blurb: "A simple temperature reading for board health, weather, or a factory cell.",
  },
  {
    id: "photodiode",
    name: "Photodiode / ambient light",
    modality: "Light",
    iface: "Analog / I2C",
    fit: "Native",
    blurb: "Measures ambient light. Useful for day and night behavior and solar-powered flight.",
  },
  {
    id: "quad-pd",
    name: "Quadrant photodiode / PSD",
    modality: "Light",
    iface: "Analog",
    fit: "Native",
    blurb: "A simple light sensor that tracks a bright object.",
  },
  {
    id: "spad",
    name: "SPAD / dToF array",
    modality: "Ranging",
    iface: "Parallel / SPI",
    fit: "Needs front-end",
    blurb: "A 3D sensor that times single photons to measure distance.",
  },
  {
    id: "scan-lidar",
    name: "Scanning LiDAR",
    modality: "Ranging",
    iface: "Ethernet / UART",
    fit: "Cut unless sparsified",
    blurb: "A scanning LiDAR. We take the detections, not the full 3D point cloud.",
  },
  {
    id: "mic",
    name: "Single microphone",
    modality: "Acoustic",
    iface: "I2S / PDM",
    fit: "Native",
    blurb: "One microphone. Good for recognizing sounds. It cannot tell you which way they came from.",
  },
  {
    id: "mic-array",
    name: "Microphone array",
    modality: "Acoustic",
    iface: "I2S / TDM / PDM",
    fit: "Native",
    blurb: "Several microphones together. They find the direction of a sound, such as a drone or a vehicle.",
  },
  {
    id: "large-mic-array",
    name: "Large microphone array",
    modality: "Acoustic",
    iface: "I2S / TDM",
    fit: "Native",
    blurb: "A larger array for finer direction-finding. Sound can wake the rest of the board.",
  },
  {
    id: "hydrophone",
    name: "Hydrophone",
    modality: "Acoustic",
    iface: "Analog / I2S",
    fit: "Needs front-end",
    blurb: "An underwater microphone for hulls and towed nodes.",
  },
  {
    id: "hydro-array",
    name: "Hydrophone array",
    modality: "Acoustic",
    iface: "Analog / I2S",
    fit: "Needs front-end",
    blurb: "Several underwater microphones. Finds the direction of a sound under water.",
  },
  {
    id: "contact-mic",
    name: "Contact mic / structure vibration",
    modality: "Acoustic",
    iface: "Analog / I2S",
    fit: "Native",
    blurb: "A contact microphone on a drill, hull, or machine. Listens to vibration for health and leaks.",
  },
  {
    id: "geophone",
    name: "Geophone / seismic",
    modality: "Vibration",
    iface: "Analog",
    fit: "Needs front-end",
    blurb: "A ground sensor for footsteps, vehicles, and digging.",
  },
  {
    id: "ultrasonic",
    name: "Ultrasonic transducer",
    modality: "Acoustic",
    iface: "GPIO / analog",
    fit: "Native",
    blurb: "Short-range sound for distance, leaks, and occupancy. It sends out a ping.",
  },
  {
    id: "infrasound",
    name: "Infrasound microphone",
    modality: "Acoustic",
    iface: "Analog / I2S",
    fit: "Needs front-end",
    blurb: "A microphone for very low-frequency sound, such as large machinery and aircraft.",
  },
  {
    id: "helmet-mic",
    name: "Helmet / bone-conduction mic",
    modality: "Acoustic",
    iface: "I2S / PDM",
    fit: "Native",
    blurb: "A microphone on a helmet. Shares the direction of a sound with nearby devices.",
  },
  {
    id: "imu",
    name: "IMU (accel + gyro)",
    modality: "Inertial",
    iface: "SPI / I2C",
    fit: "Native",
    blurb: "A motion sensor for flight and walking. It gives context to every other sensor.",
  },
  {
    id: "mag",
    name: "Magnetometer",
    modality: "Inertial",
    iface: "I2C / SPI",
    fit: "Native",
    blurb: "A compass sensor for heading, nearby metal and electrical noise.",
  },
  {
    id: "baro",
    name: "Barometer / altimeter",
    modality: "Environment",
    iface: "I2C",
    fit: "Native",
    blurb: "Air pressure, for height and weather.",
  },
  {
    id: "pitot",
    name: "Pitot / airspeed / AoA",
    modality: "Inertial",
    iface: "Analog / I2C",
    fit: "Native",
    blurb: "Airspeed, for gliders and small aircraft.",
  },
  {
    id: "strain",
    name: "Strain gauge / load cell",
    modality: "Mechanical",
    iface: "Analog",
    fit: "Needs front-end",
    blurb: "Measures force on a wing, a pack, or a factory tool.",
  },
  {
    id: "encoder",
    name: "Rotary encoder / wheel odometry",
    modality: "Mechanical",
    iface: "GPIO / SPI",
    fit: "Native",
    blurb: "Wheel or motor rotation for robots and factory cells, so they can keep track of position.",
  },
  {
    id: "tactile",
    name: "Tactile / capacitive array",
    modality: "Mechanical",
    iface: "I2C",
    fit: "Needs front-end",
    blurb: "Touch and contact on a grip or a housing.",
  },
  {
    id: "rf-passive",
    name: "Passive RF / SDR front-end",
    modality: "RF",
    iface: "I/Q + timestamps",
    fit: "Native",
    blurb: "A radio listener. It finds transmitters, drone controllers and jammers.",
  },
  {
    id: "rf-array",
    name: "Multi-channel RF / DoA array",
    modality: "RF",
    iface: "I/Q + timestamps",
    fit: "Native",
    blurb: "Several radio channels together, so the chip can tell which direction a signal came from.",
  },
  {
    id: "gnss-rf",
    name: "GNSS RF as a signal",
    modality: "RF",
    iface: "I/Q",
    fit: "Native",
    blurb: "Listens to GPS-band radio to map jamming and spoofing.",
  },
  {
    id: "mmwave",
    name: "mmWave FMCW radar module",
    modality: "RF",
    iface: "SPI / CSI / UART",
    fit: "Needs front-end",
    blurb: "A small radar. We take the detections, not the full radar cube.",
  },
  {
    id: "adsb",
    name: "ADS-B / AIS / SSR receiver",
    modality: "RF",
    iface: "UART / packet",
    fit: "Native",
    blurb: "Public aircraft or ship broadcasts as extra context.",
  },
  {
    id: "emi",
    name: "EMI probe / current sense",
    modality: "RF",
    iface: "Analog / SPI",
    fit: "Native",
    blurb: "Watches the machine's own power and electrical noise for faults.",
  },
  {
    id: "humidity",
    name: "Humidity",
    modality: "Environment",
    iface: "I2C",
    fit: "Native",
    blurb: "Humidity, for condensation, icing risk and factory climate.",
  },
  {
    id: "rain-ice",
    name: "Rain / icing sensor",
    modality: "Environment",
    iface: "GPIO / analog",
    fit: "Native",
    blurb: "Rain and ice, so a device in the field can look after itself.",
  },
  {
    id: "radiation",
    name: "Radiation detector",
    modality: "Environment",
    iface: "Pulse / SPI",
    fit: "Needs front-end",
    blurb: "Radiation, for high-altitude and space payloads.",
  },
  {
    id: "chem-cell",
    name: "Chemical / MOS / NDIR cell",
    modality: "Chemical",
    iface: "Analog / I2C",
    fit: "Needs front-end",
    blurb: "A gas sensor. It is slow and prone to drift, so sound is often a better first check for leaks.",
  },
  {
    id: "e-nose",
    name: "Electronic nose array",
    modality: "Chemical",
    iface: "I2C / analog",
    fit: "Cut unless sparsified",
    blurb: "A research smell sensor. It is slow, and its readings drift.",
  },
  {
    id: "fiber-das",
    name: "Fiber DAS interrogator output",
    modality: "Acoustic",
    iface: "Ethernet / channels",
    fit: "Needs front-end",
    blurb: "Channels from a fiber-optic listening system. The chip reads those channels.",
  },
  {
    id: "gnss-pvt",
    name: "GNSS PVT fix",
    modality: "Inertial",
    iface: "UART",
    fit: "Cut unless sparsified",
    blurb: "A GPS position fix. Useful in the lab. In the field we pair it with motion and radio sensors.",
  },
];

export const MODALITIES = [...new Set(SENSORS.map((s) => s.modality))];

export const RANK_HINTS: Record<SensorRank | "all", string> = {
  core: "These sensors connect directly to the chip.",
  possible: "These sensors need extra electronics in front of the chip.",
  rare: "The chip takes a short summary from these sensors, not the full raw data.",
  all: "This is every sensor we design for.",
};

export function rankOf(id: string): SensorRank {
  if (CORE.has(id)) return "core";
  if (RARE.has(id)) return "rare";
  return "possible";
}

export function fitLabel(fit: SensorFit): string {
  if (fit === "Native") return "Works directly";
  if (fit === "Needs front-end") return "Needs extra electronics";
  return "Use a summary";
}
