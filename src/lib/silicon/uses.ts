export type UseCase = {
  id: string;
  sensing: string;
  title: string;
};

export const USE_CASES: UseCase[] = [
  {
    id: "drone-isr",
    sensing: "Radio, microphones, thermal",
    title: "Reconnaissance drones",
  },
  {
    id: "drone-nav",
    sensing: "LiDAR, motion sensors, air data",
    title: "Micro-drones that fly without GPS",
  },
  {
    id: "drone-cuas",
    sensing: "Microphone arrays, radio receivers",
    title: "Counter-drone watch",
  },
  {
    id: "drone-inspect",
    sensing: "Thermal, LiDAR, vibration",
    title: "Inspection drones",
  },
  {
    id: "drone-ag",
    sensing: "Thermal, LiDAR",
    title: "Crop-scouting drones",
  },
  {
    id: "medical",
    sensing: "Heart and body signals (ECG, EEG, bio-impedance)",
    title: "Medical wearables",
  },
  {
    id: "aerospace",
    sensing: "LiDAR, radar, radio",
    title: "Aerospace",
  },
  {
    id: "auto",
    sensing: "Cabin radar, ultrasonic, vibration",
    title: "Automotive",
  },
  {
    id: "industrial",
    sensing: "Vibration, heat, sound",
    title: "Industrial monitoring",
  },
  {
    id: "ag",
    sensing: "Soil and plant sensors",
    title: "Agriculture",
  },
  {
    id: "prosthetics",
    sensing: "Force, muscle signals",
    title: "Robotics and prosthetics",
  },
  {
    id: "environment",
    sensing: "Ground vibration, gas",
    title: "Environmental monitoring",
  },
  {
    id: "maritime",
    sensing: "Hull strain, underwater microphones",
    title: "Maritime",
  },
  {
    id: "mining",
    sensing: "Gas, rock vibration",
    title: "Mining and underground",
  },
  {
    id: "consumer",
    sensing: "Voice, motion, gesture",
    title: "Consumer electronics",
  },
  {
    id: "buildings",
    sensing: "Sound, occupancy, air quality, strain",
    title: "Buildings and materials",
  },
  {
    id: "energy",
    sensing: "Electrical arcing, pressure",
    title: "Energy and utilities",
  },
  {
    id: "infra",
    sensing: "Concrete strain, crack sounds",
    title: "Infrastructure",
  },
  {
    id: "logistics",
    sensing: "Temperature, tilt, shock",
    title: "Logistics and cold chain",
  },
  {
    id: "disaster",
    sensing: "Heat, sound",
    title: "Disaster response",
  },
  {
    id: "space",
    sensing: "Radiation, heat, strain",
    title: "Space",
  },
  {
    id: "security",
    sensing: "Sound, perimeter sensors",
    title: "Security",
  },
  {
    id: "sports",
    sensing: "Motion, muscle signals",
    title: "Sports science",
  },
  {
    id: "livestock",
    sensing: "Temperature, movement",
    title: "Livestock",
  },
  {
    id: "retail",
    sensing: "RFID and radio tags",
    title: "Retail and asset tracking",
  },
];
