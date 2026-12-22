"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface SelectOption {
  value: string;
  label: string;
  badgeColor?: string;
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "Select...",
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  const selected = options.find((o) => o.value === value);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="no-focus-ring flex h-11 w-full items-center justify-between gap-2 rounded-[12px] bg-[var(--surface-2)] px-3.5 text-left text-[15px] text-[var(--label)] transition active:opacity-85"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          {selected?.badgeColor && (
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ background: selected.badgeColor }}
            />
          )}
          <span className="truncate">{selected?.label ?? placeholder}</span>
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-[var(--label-3)] transition-transform ${
            open ? "rotate-180 text-[var(--accent)]" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="glass absolute left-0 right-0 z-50 mt-1.5 max-h-60 overflow-y-auto rounded-[16px] border border-[var(--separator)] p-1.5"
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`no-focus-ring flex w-full items-center justify-between gap-2 rounded-[10px] px-3 py-2 text-left text-[14px] font-medium transition ${
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "text-[var(--label)] hover:bg-[var(--surface-2)]"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    {opt.badgeColor && (
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ background: opt.badgeColor }}
                      />
                    )}
                    <span className="truncate">{opt.label}</span>
                  </span>
                  {active && <Check size={15} className="shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
