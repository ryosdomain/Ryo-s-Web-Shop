"use client";
export default function QtyStepper({ value, onChange, min = 1, max = 99 }: { value: number; onChange: (n: number) => void; min?: number; max?: number }) {
  return (
    <div className="border-ink/15 inline-flex items-center rounded-full border bg-white">
      <button type="button" aria-label="Decrease quantity" disabled={value <= min} onClick={() => onChange(value - 1)} className="h-10 w-10 rounded-full text-lg disabled:opacity-30">−</button>
      <span className="w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)} className="h-10 w-10 rounded-full text-lg disabled:opacity-30">+</button>
    </div>
  );
}
