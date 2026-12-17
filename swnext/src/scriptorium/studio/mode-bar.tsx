export function ModeBar({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (id: string) => void;
  options: { id: string; label: string }[];
}) {
  return (
    <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className={`min-h-11 shrink-0 rounded-full border px-4 text-sm ${
            value === option.id ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
