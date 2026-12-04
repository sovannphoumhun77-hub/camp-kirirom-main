import { useEffect, useRef, useState } from "react";
export default function GuestDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const options = [1, 2, 3, 4];

  useEffect(() => {
    const handle = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    if (open) document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  return (
    <div className="province-dropdown" ref={ref}>
      <button
        type="button"
        className={`province-trigger ${open ? "is-open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{value} {value === 1 ? "guest" : "guests"}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={`province-chevron ${open ? "flipped" : ""}`}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <ul className="province-list" role="listbox">
          {options.map((n) => {
            const label = `${n} ${n === 1 ? "guest" : "guests"}`;
            const isSelected = value === n;
            return (
              <li
                key={n}
                role="option"
                aria-selected={isSelected}
                className={`province-option ${isSelected ? "selected" : ""}`}
                onMouseDown={(e) => { e.preventDefault(); onChange(n); setOpen(false); }}
              >
                {isSelected && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m5 12 4 4L19 6" />
                  </svg>
                )}
                {label}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
