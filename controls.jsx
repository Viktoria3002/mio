import React from "react";
import { moods, dateLabel } from "../model.js";
export function Rhythm({ entries, weeks = 1 }) {
  function mark(i) {
    let day = new Date();
    day.setDate(day.getDate() - 6 + i);
    let item = entries.find(
      (e) => new Date(e.created_at).toDateString() === day.toDateString(),
    );
    let color = !item
      ? "var(--empty)"
      : item.stress <= 2
        ? "var(--calm)"
        : item.stress === 3
          ? "var(--load)"
          : "var(--lime)";
    return (
      <i
        key={i}
        title={
          dateLabel(day) + " · " + (item ? moods[item.mood] : "Без отметки")
        }
        style={{ background: color }}
      />
    );
  }
  let days = Array.from({ length: 7 }, (_, i) => {
    let day = new Date();
    day.setDate(day.getDate() - 6 + i);
    return (
      <span key={i}>
        {day.toLocaleDateString("ru", { weekday: "short" })}
        {Array.from({ length: weeks }, (_, j) => mark(i - 7 * (weeks - 1 - j)))}
      </span>
    );
  });
  return <div className="week">{days}</div>;
}
export function Stepper({ step }) {
  return (
    <div className="steps">
      {["О себе", "Самочувствие", "Рекомендация"].map((s, i) => (
        <div key={s}>
          <i className={i <= step ? "on" : ""}>
            {i < step ? "✓" : i === step ? "◆" : ""}
          </i>
          {s}
        </div>
      ))}
    </div>
  );
}
export function Options({ items, value, onChange, icons = [] }) {
  return (
    <div className="options">
      {items.map((s, i) => {
        const Icon = icons[i];
        return (
          <button
            type="button"
            key={s}
            className={value === i ? "chosen" : ""}
            onClick={() => onChange(i)}
            aria-pressed={value === i}
          >
            {Icon && <Icon />}
            {s.includes(" · ") ? (
              <>
                <b>{i + 1}</b>
                {s.split(" · ")[1]}
              </>
            ) : (
              s
            )}
          </button>
        );
      })}
    </div>
  );
}
