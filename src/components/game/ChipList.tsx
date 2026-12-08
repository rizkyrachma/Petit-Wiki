import { splitList } from "@/lib/format";

export interface ChipListProps {
  title: string;
  text?: string | null;
  items?: readonly string[];
  className?: string;
}

export function ChipList({
  title,
  text,
  items,
  className = "",
}: ChipListProps) {
  const values = items
    ? items.map((v) => v.trim()).filter((v) => v.length > 0)
    : splitList(text);

  // DESIGN.md 6.7: kelompok preferensi kosong disembunyikan, tidak ditampilkan kosong.
  if (values.length === 0) {
    return null;
  }

  return (
    <div className={`space-y-2 ${className}`.trim()}>
      <h3 className="text-base font-extrabold italic text-ink-primary">
        {title}
      </h3>
      <ul className="flex flex-wrap gap-2">
        {values.map((item) => (
          <li
            key={item}
            className="inline-flex items-center rounded-pill bg-cream-chip px-3.5 py-1.5 text-sm font-bold text-ink-primary shadow-[0_3px_0_rgba(150,130,95,0.22)]"
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
