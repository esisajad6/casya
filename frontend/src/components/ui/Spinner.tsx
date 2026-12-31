export default function Spinner({ label = "در حال بارگذاری…" }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 text-sm font-bold text-brand-800" role="status">
      <span
        className="h-5 w-5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-800"
        aria-hidden
      />
      {label}
    </div>
  );
}
