import { Mark, USE_MARKS } from "@/components/silicon/Mark";
import { USE_CASES } from "@/lib/silicon/uses";

export function IndustriesGrid() {
  return (
    <ul className="mt-6 grid border-t border-l border-si-line bg-white sm:grid-cols-2 lg:grid-cols-3">
      {USE_CASES.map((item) => (
        <li
          key={item.id}
          className="flex items-start gap-3 border-r border-b border-si-line px-4 py-4"
        >
          <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center border border-si-line text-si-accent">
            <Mark name={USE_MARKS[item.id] ?? "die"} className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-medium text-si-fg">{item.title}</span>
            <span className="mt-1 block text-xs leading-relaxed text-si-muted">{item.sensing}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
