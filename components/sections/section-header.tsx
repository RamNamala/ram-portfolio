import { cn } from "@/lib/utils";
import { MaskText, Reveal } from "@/components/motion/reveal";

type Props = {
  id: string;
  index: number;
  label: string;
  title: string;
  intro?: string;
  className?: string;
  /** Quieter styling for supporting sections (Background). */
  quiet?: boolean;
};

/** Mono "system readout" label + heading. The h2 id is used by aria-labelledby. */
export function SectionHeader({ id, index, label, title, intro, className, quiet }: Props) {
  return (
    <header className={cn("max-w-3xl", className)}>
      <p className="readout">
        {`SYS.${label}`}
        <span aria-hidden>{" // "}</span>
        <span className="text-signal">{String(index).padStart(2, "0")}</span>
      </p>
      <h2
        id={`${id}-title`}
        className={cn(
          "mt-3 font-semibold tracking-[-0.02em] text-balance",
          quiet ? "text-h3" : "text-h2",
        )}
      >
        <MaskText>{title}</MaskText>
      </h2>
      {intro ? (
        <Reveal>
          <p className="mt-4 text-pretty text-muted-foreground">{intro}</p>
        </Reveal>
      ) : null}
    </header>
  );
}

export function SectionShell({
  id,
  children,
  className,
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn("scroll-mt-14 border-b border-line", className)}
    >
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">{children}</div>
    </section>
  );
}
