interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  align?: "center" | "start";
}

export default function SectionHeading({ title, subtitle, align = "center" }: SectionHeadingProps) {
  const alignClass = align === "center" ? "text-center items-center" : "text-start items-start";
  return (
    <div className={`flex flex-col gap-3 ${alignClass}`}>
      <h2 className="section-title">{title}</h2>
      <span className="h-1 w-16 rounded-full bg-accent-500" aria-hidden />
      {subtitle ? <p className="max-w-2xl text-sm leading-7 text-ink/70">{subtitle}</p> : null}
    </div>
  );
}
