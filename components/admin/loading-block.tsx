export function LoadingBlock({ label = "Loading" }: { label?: string }) {
  return (
    <p role="status" className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
      {label}…
    </p>
  );
}
