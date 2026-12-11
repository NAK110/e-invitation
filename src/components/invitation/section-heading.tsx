type SectionHeadingProps = { id: string; children: string };

export function SectionHeading({ id, children }: SectionHeadingProps) {
  return (
    <header className="mb-8 text-center">
      <h2 id={id} className="font-display text-3xl text-foreground">
        {children}
      </h2>
    </header>
  );
}
