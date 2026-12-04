import { useEffect, useRef, useState } from "react";
import { MONTH_NAMES, DAY_LABELS, parseDateStr, toDateStr } from "../data/hotels";

export default function DatePickerField({ label, value, onChange, minDate, placeholder }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const today = new Date(); today.setHours(0,0,0,0);
  const selected = parseDateStr(value);

  const initView = selected || (minDate ? parseDateStr(minDate) : today);
  const [viewYear, setViewYear] = useState(initView.getFullYear());
  const [viewMonth, setViewMonth] = useState(initView.getMonth());

  useEffect(() => {
    const handle = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    if (open) document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const minD = minDate ? parseDateStr(minDate) : today;

  const selectDay = (day) => {
    if (!day) return;
    const d = new Date(viewYear, viewMonth, day);
    if (d < minD) return;
    onChange(toDateStr(d));
    setOpen(false);
  };

  const displayValue = selected
    ? selected.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : placeholder || "Select date";

  return (
    <div className="province-dropdown datepicker-wrap" ref={ref}>
      <button
        type="button"
        className={`province-trigger ${open ? "is-open" : ""} ${!value ? "placeholder-trigger" : ""}`}
        onClick={() => setOpen(v => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span>{displayValue}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{color:"#b0b8a8"}}>
          <rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>
        </svg>
      </button>

      {open && (
        <div className="calendar-panel" role="dialog" aria-label={`Select ${label}`}>
          <div className="cal-header">
            <span className="cal-month-label">
              {MONTH_NAMES[viewMonth]} {viewYear}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 9 6 6 6-6"/>
              </svg>
            </span>
            <div className="cal-nav">
              <button type="button" className="cal-nav-btn" onClick={prevMonth} aria-label="Previous month">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5m-7 7 7-7 7 7"/></svg>
              </button>
              <button type="button" className="cal-nav-btn" onClick={nextMonth} aria-label="Next month">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14m7-7-7 7-7-7"/></svg>
              </button>
            </div>
          </div>

          <div className="cal-grid">
            {DAY_LABELS.map(d => (
              <div key={d} className="cal-day-label">{d}</div>
            ))}
            {cells.map((day, i) => {
              if (!day) return <div key={`e-${i}`} />;
              const cellDate = new Date(viewYear, viewMonth, day);
              cellDate.setHours(0,0,0,0);
              const isToday = cellDate.getTime() === today.getTime();
              const isSelected = selected && cellDate.getTime() === selected.getTime();
              const isDisabled = cellDate < minD;
              return (
                <button
                  key={day}
                  type="button"
                  className={`cal-day${isToday ? " is-today" : ""}${isSelected ? " is-selected" : ""}${isDisabled ? " is-disabled" : ""}`}
                  onClick={() => selectDay(day)}
                  disabled={isDisabled}
                  tabIndex={isDisabled ? -1 : 0}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="cal-footer">
            <button type="button" className="cal-action" onClick={() => { onChange(""); setOpen(false); }}>Clear</button>
            <button type="button" className="cal-action cal-today" onClick={() => { const t = toDateStr(today); if(!minDate || t >= minDate) { onChange(t); setOpen(false); } }}>Today</button>
          </div>
        </div>
      )}
    </div>
  );
}
