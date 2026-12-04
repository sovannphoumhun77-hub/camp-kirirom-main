import { useEffect, useRef, useState } from "react";
import { CAMBODIA_PROVINCES } from "../data/hotels";

export default function ProvinceDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const displayValue = value || "All of Cambodia";

  return (
    <div className="province-dropdown" ref={ref}>
      <button
        type="button"
        className={`province-trigger ${open ? "is-open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{displayValue}</span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`province-chevron ${open ? "flipped" : ""}`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <ul className="province-list" role="listbox" aria-label="Select province">
          {CAMBODIA_PROVINCES.map((p) => {
            const val = p === "All of Cambodia" ? "" : p;
            const isSelected = (value || "") === val;
            return (
              <li
                key={p}
                role="option"
                aria-selected={isSelected}
                className={`province-option ${isSelected ? "selected" : ""}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange(val);
                  setOpen(false);
                }}
              >
                {isSelected && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m5 12 4 4L19 6" />
                  </svg>
                )}
                {p}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
