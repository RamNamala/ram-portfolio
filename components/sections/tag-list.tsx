import { cn } from "@/lib/utils";

export function TagList({
  tags,
  label,
  className,
}: {
  tags: readonly string[];
  label: string;
  className?: string;
}) {
  return (
    <ul aria-label={label} className={cn("flex flex-wrap gap-1.5", className)}>
      {tags.map((t) => (
        <li
          key={t}
          className="rounded-sm border border-line bg-sunken px-2 py-0.5 font-mono text-[0.72rem] text-muted-foreground"
        >
          {t}
        </li>
      ))}
    </ul>
  );
}
