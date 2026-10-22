const OFFERINGS: { title: string; audience: string; body: string }[] = [
  {
    title: "Core production line",
    audience: "Design services for AI labs.",
    body: "A new core every three months, each one built for your latest model and better than the last.",
  },
  {
    title: "Single run",
    audience: "Design services for AI labs.",
    body: "One core, designed around your next model, together with your team, and taken to tape-out.",
  },
  {
    title: "Design licences",
    audience: "For AI labs.",
    body: "We license a core design that carries your model, so you can ship it as silicon.",
  },
  {
    title: "Cores",
    audience: "For teams that run models.",
    body: "Cores for transformers and large language models, in a data centre, on a device or at the edge.",
  },
];

export function Offerings() {
  return (
    <ul className="cols ways">
      {OFFERINGS.map((offer) => (
        <li key={offer.title}>
          <h3>{offer.title}</h3>
          <p>
            <b>{offer.audience}</b> {offer.body}
          </p>
        </li>
      ))}
    </ul>
  );
}
