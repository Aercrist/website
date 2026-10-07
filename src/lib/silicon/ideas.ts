export type Idea = {
  id: string;
  image: string;
  alt: string;
  title: string;
  body: string;
  link?: { href: string; label: string };
};

export const DRONE_IDEAS: Idea[] = [
  {
    id: "long-range",
    image: "/silicon/story-field.jpg",
    alt: "Illustration of a fixed-wing drone over hills at dusk",
    title: "Long-range drones",
    body: "A drone far from base can lose its link and carry on with the mission. It recognizes what its cameras see and sends back a short report instead of hours of video.",
  },
  {
    id: "no-gps",
    image: "/silicon/gallery/drone-nav.jpg",
    alt: "Illustration of a small drone in a dark industrial building",
    title: "Flying without GPS",
    body: "A small drone can find its way with its own camera, LiDAR, motion and air-data sensors when GPS is jammed or out of reach, such as indoors or underground.",
  },
  {
    id: "leak",
    image: "/silicon/gallery/leak-detection.jpg",
    alt: "Illustration of a drone with a microphone array beside a gas pipeline",
    title: "Gas-leak detection",
    body: "A microphone array under the drone listens as it flies along a pipeline, and the chip works out where a leak is before the drone moves on.",
    link: { href: "/leak-detection", label: "How leak detection works" },
  },
  {
    id: "inspection",
    image: "/silicon/gallery/drone-inspect.jpg",
    alt: "Illustration of an inspection drone beside a power-line insulator",
    title: "Inspection drones",
    body: "An inspection drone can spot a fault while it is still on site, such as a hot insulator or a cracked part, and take a closer look before it lands.",
  },
  {
    id: "crops",
    image: "/silicon/gallery/drone-ag.jpg",
    alt: "Illustration of a drone over rows of crops at night",
    title: "Crop-scouting drones",
    body: "A crop drone can flag stressed plants and pests as it flies, so the farmer has a map of problem areas when it lands.",
  },
];

export const OTHER_IDEAS: Idea[] = [
  {
    id: "field",
    image: "/silicon/gallery/ag.jpg",
    alt: "Illustration of a small field sensor in soil",
    title: "Field sensors",
    body: "A sensor in a field or forest can sleep for months on very little power, wake when something happens, and decide on the spot whether to raise an alert.",
  },
  {
    id: "wildfire",
    image: "/silicon/gallery/environment.jpg",
    alt: "Illustration of a monitoring node on a tower in a forest",
    title: "Wildfire watch",
    body: "A node on a tower can listen and sense heat around the clock, and raise the alarm itself as soon as it detects a fire starting.",
  },
  {
    id: "buildings",
    image: "/silicon/gallery/buildings.jpg",
    alt: "Illustration of a small sensor on a corridor ceiling",
    title: "Buildings",
    body: "A ceiling sensor can notice a water leak or a room in use without recording the room. The building gets the alert, and the people keep their privacy.",
  },
  {
    id: "materials",
    image: "/silicon/gallery/infra.jpg",
    alt: "Illustration of sensors fixed to a concrete beam",
    title: "Bridges and materials",
    body: "Sensors fixed to concrete or steel can listen for the sound of a crack forming and report the structure's condition.",
  },
  {
    id: "wearables",
    image: "/silicon/gallery/consumer.jpg",
    alt: "Illustration of earbuds next to a chip",
    title: "Wearables",
    body: "Earbuds and other wearables can run speech and sound models on the device, so the battery lasts longer and personal data stays with the wearer.",
  },
  {
    id: "health",
    image: "/silicon/gallery/medical.jpg",
    alt: "Illustration of a wearable health patch",
    title: "Health patches",
    body: "A patch can watch heart signals continuously and flag a problem on the device, without sending the data to a cloud server to be checked.",
  },
  {
    id: "marine",
    image: "/silicon/gallery/maritime.jpg",
    alt: "Illustration of equipment on a boat hull",
    title: "Autonomous boats and buoys",
    body: "A boat or buoy far from shore can listen under water, work out what it has heard, and send a short report over a slow link.",
  },
  {
    id: "industrial",
    image: "/silicon/gallery/energy.jpg",
    alt: "Illustration of a sensor on power-line equipment",
    title: "Industrial and utility monitoring",
    body: "A sensor on a machine or power line can pick up the change in sound or vibration that comes before a failure, and warn the operator before anything stops.",
  },
  {
    id: "robots",
    image: "/silicon/gallery/prosthetics.jpg",
    alt: "Illustration of a robotic hand next to a chip",
    title: "Robots and prosthetics",
    body: "A robot gripper or prosthetic hand can adjust its grip as it touches something, because the control runs on the device instead of waiting on a server.",
  },
  {
    id: "space",
    image: "/silicon/gallery/space.jpg",
    alt: "Illustration of a spacecraft module",
    title: "Space",
    body: "A satellite can check its own health and sort its data on board, then send down only what matters over a limited link.",
  },
];

const ALL_IDEAS = [...DRONE_IDEAS, ...OTHER_IDEAS];

function pickIdeas(ids: string[]) {
  return ids.map((id) => {
    const idea = ALL_IDEAS.find((entry) => entry.id === id);
    if (!idea) throw new Error(`Unknown idea: ${id}`);
    return idea;
  });
}

// Mixed on purpose: drones sit among the other applications, not ahead of them.
export const HOME_IDEAS = pickIdeas([
  "long-range",
  "wearables",
  "industrial",
  "no-gps",
  "health",
  "field",
  "robots",
  "space",
]);
