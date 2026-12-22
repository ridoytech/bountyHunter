"use client";

import { Minus, Plus } from "lucide-react";

export function NumberStepper({
  value,
  onChange,
  step = 1,
  min = 0,
  max = 1_000_000,
  prefix,
  suffix,
  disabled = false,
}: {
  value: number;
  onChange: (next: number) => void;
  step?: number;
  min?: number;
  max?: number;
  prefix?: string;
  suffix?: string;
  disabled?: boolean;
}) {
  function adjust(delta: number) {
    if (disabled) return;
    const raw = Number((value + delta).toFixed(2));
    onChange(Math.min(max, Math.max(min, raw)));
  }

  return (
    <div
      className={`flex h-10 items-center overflow-hidden rounded-[12px] bg-[var(--surface-2)] px-1.5 ${
        disabled ? "opacity-50" : ""
      }`}
    >
      <button
        type="button"
        disabled={disabled || value <= min}
        onClick={() => adjust(-step)}
        aria-label="Decrease"
        className="no-focus-ring flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[var(--surface)] text-[var(--label-2)] transition hover:text-[var(--label)] active:scale-90 disabled:opacity-35"
      >
        <Minus size={13} />
      </button>

      <div className="flex min-w-0 flex-1 items-center justify-center gap-0.5 px-2">
        {prefix && (
          <span className="text-[13px] font-medium text-[var(--label-3)]">
            {prefix}
          </span>
        )}
        <input
          type="number"
          step="any"
          disabled={disabled}
          value={value}
          onChange={(e) => {
            const n = Number(e.target.value);
            if (!Number.isNaN(n)) onChange(n);
          }}
          className="no-focus-ring w-full bg-transparent text-center text-[15px] font-semibold text-[var(--label)] outline-none tabular"
        />
        {suffix && (
          <span className="text-[13px] font-medium text-[var(--label-3)]">
            {suffix}
          </span>
        )}
      </div>

      <button
        type="button"
        disabled={disabled || value >= max}
        onClick={() => adjust(step)}
        aria-label="Increase"
        className="no-focus-ring flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[var(--surface)] text-[var(--label-2)] transition hover:text-[var(--label)] active:scale-90 disabled:opacity-35"
      >
        <Plus size={13} />
      </button>
    </div>
  );
}
