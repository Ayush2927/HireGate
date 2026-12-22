export default function SectionHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="max-w-4xl">
      <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
        <span className="h-px w-6 bg-blue-600" />
        {eyebrow}
      </p>
      <h2 className="mt-4 text-balance text-4xl font-bold tracking-tight text-slate-900 sm:text-[40px] sm:leading-[1.1]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 max-w-xl text-[15px] leading-7 text-slate-600">
          {subtitle}
        </p>
      )}
    </div>
  );
}
