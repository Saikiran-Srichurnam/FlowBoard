
import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";

import { useDashboardDate } from "../../context/DashboardDateContext";

function DateRangePicker() {
  const { dateRange, setDateRange } = useDashboardDate();

  const [range, setRange] = useState(dateRange);
  const [open, setOpen] = useState(false);

  const pickerRef = useRef(null);

  // const formatDate = (date) => {
  //   if (!date) return "Select date";

  //   return date.toLocaleDateString("en-US", {
  //     month: "short",
  //     day: "numeric",
  //     year: "numeric",
  //   });
  // };


  const formatDate = (date) => {
    if (!date) return "No due date";

    let parsedDate;

    if (
      typeof date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
      const [year, month, day] = date.split("-").map(Number);
      parsedDate = new Date(year, month - 1, day);
    } else {
      parsedDate = new Date(date);
    }

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };


  // Open picker with the currently applied date range
  const handleToggle = () => {
    if (!open) {
      setRange(dateRange);
    }

    setOpen((prev) => !prev);
  };

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event) => {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(event.target)
      ) {
        setRange(dateRange);
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setRange(dateRange);
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open, dateRange]);

  const isRangeComplete = Boolean(range?.from && range?.to);

  // Apply selected dates to the shared Dashboard state
  const handleApply = () => {
    if (!isRangeComplete) return;

    const from = new Date(range.from);
    from.setHours(0, 0, 0, 0);

    const to = new Date(range.to);
    to.setHours(23, 59, 59, 999);

    setDateRange({ from, to });
    setOpen(false);
  };

  return (
    <div ref={pickerRef} className="relative">
      {/* Date range button */}
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-body shadow-sm transition-colors hover:bg-surface-hover hover:text-heading"
      >
        <CalendarDays size={14} className="text-primary" />

        <span>
          {formatDate(dateRange.from)} – {formatDate(dateRange.to)}
        </span>

        <ChevronDown
          size={13}
          className={`transition-transform ${open ? "rotate-180" : ""
            }`}
        />
      </button>

      {/* Calendar dropdown */}
      {open && (
        <div
          role="dialog"
          aria-label="Select date range"
          className="absolute right-0 top-full z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-border bg-surface p-3 shadow-xl"
        >
          {/* Calendar */}
          <DayPicker
            mode="range"
            selected={range}
            onSelect={(selectedRange) =>
              setRange(selectedRange ?? {})
            }
            defaultMonth={range.from || new Date()}
            showOutsideDays
            className="flowboard-calendar"
          />

          {/* Selected range */}
          <div className="border-t border-border pt-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-muted">
                From
              </span>

              <span className="text-[11px] font-medium text-heading">
                {formatDate(range.from)}
              </span>
            </div>

            <div className="mt-2 flex items-center justify-between">
              <span className="text-[11px] text-muted">
                To
              </span>

              <span className="text-[11px] font-medium text-heading">
                {formatDate(range.to)}
              </span>
            </div>
          </div>

          {/* Apply */}
          <button
            type="button"
            disabled={!isRangeComplete}
            onClick={handleApply}
            className="mt-3 w-full cursor-pointer rounded-lg bg-primary px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            Apply
          </button>
        </div>
      )}
    </div>
  );
}

export default DateRangePicker;
