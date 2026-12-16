import React, { useState, useEffect } from "react";
import { Photo } from "../atoms/elements.jsx";
import { Rhythm, Options } from "../molecules/controls.jsx";
import { PhotoPicker } from "../molecules/PhotoPicker.jsx";
import { moods, img, dateLabel } from "../model.js";
import { mediaEntries, records, online } from "../data.js";
import { Camera, Palette, Image, CalendarDays } from "lucide-react";
export function Diary({ entries }) {
  const [mode, setMode] = useState(0),
    [note, setNote] = useState(""),
    [notes, setNotes] = useState([]),
    [error, setError] = useState(""),
    [reading, setReading] = useState(false),
    [busy, setBusy] = useState(false),
    [offset, setOffset] = useState(0),
    [filter, setFilter] = useState(null);
  const [kind, setKind] = useState(null),
    [color, setColor] = useState("#daff38"),
    [files, setFiles] = useState([]),
    [media, setMedia] = useState([]),
    [stats, setStats] = useState(false);
  useEffect(() => {
    records("notes")
      .then(setNotes)
      .catch((e) => setError(e.message));
    mediaEntries()
      .then(setMedia)
      .catch(() => setError("Локальная галерея недоступна."));
  }, []);
  const canSave =
    kind !== null &&
    !reading &&
    !(
      busy ||
      (kind === 3 && !note.trim()) ||
      (kind === 1 && (files.length < 2 || files.length > 4)) ||
      (kind === 2 && files.length !== 1)
    );
  async function submit(e) {
    e.preventDefault();
    if (!canSave) return;
    setBusy(true);
    try {
      if (kind === 3) {
        const item = await records("notes", { body: note.trim() });
        setNotes((old) => [item, ...old]);
      } else {
        const item = {
          id: crypto.randomUUID(),
          created_at: new Date().toISOString(),
          body: note.trim(),
          color: kind === 0 ? color : null,
          photos: kind === 0 ? [] : files,
        };
        setMedia(await mediaEntries(item));
      }
      setNote("");
      setFiles([]);
      setKind(null);
      setError("");
    } catch (e) {
      setError(
        e.name === "QuotaExceededError"
          ? "Недостаточно места в браузере. Попробуй выбрать фото меньшего размера."
          : e.message,
      );
    } finally {
      setBusy(false);
    }
  }
  const all = [...entries, ...notes, ...media].sort(
    (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
  );
  let date = new Date();
  let start = new Date(date.getFullYear(), date.getMonth() + offset, 1),
    days = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
  const dayKey = (d) => new Date(d).toDateString();
  return (
    <>
      <div className="journalHeading">
        <h1 className="line">Твой дневник</h1>
        <p>Смотри, как меняется твоё состояние.</p>
        <Options
          icons={[CalendarDays, CalendarDays]}
          items={["Лента", "Календарь"]}
          value={mode}
          onChange={(i) => {
            if (busy || reading) return;
            setMode(i);
            setFilter(null);
          }}
        />
      </div>
      {mode === 0 && (
        <div className="panel memory">
          <div className="memoryTitle">
            <h2>Что запомнилось сегодня?</h2>
            <button
              type="button"
              disabled={busy || reading}
              onClick={() => {
                setFiles([]);
                setKind(kind === 3 ? null : 3);
              }}
            >
              ＋ Заметка
            </button>
          </div>
          <div className="formats">
            {["Цвет дня", "Коллаж", "Фото"].map((title, i) => (
              <button
                key={title}
                disabled={busy || reading}
                className={kind === i ? "chosen" : ""}
                onClick={() => {
                  setFiles([]);
                  setKind(kind === i ? null : i);
                }}
              >
                {[<Palette />, <Image />, <Camera />][i]}
                {title}
              </button>
            ))}
          </div>
          {kind !== null && (
            <form className="compose" onSubmit={submit}>
              {kind === 0 && (
                <label>
                  Выбери цвет　
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                  />
                </label>
              )}
              {(kind === 1 || kind === 2) && (
                <PhotoPicker
                  reading={reading}
                  setReading={setReading}
                  key={kind}
                  multiple={kind === 1}
                  files={files}
                  onChange={setFiles}
                  disabled={busy || reading}
                />
              )}
              {kind !== 3 && (
                <small>Эта запись сохранится только в этом браузере.</small>
              )}
              <textarea
                aria-label="Текст заметки"
                maxLength={2000}
                placeholder="Запиши мысль или событие…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <button className="lime" disabled={!canSave}>
                Сохранить заметку
              </button>
            </form>
          )}
        </div>
      )}
      <div className="columns diaryGrid">
        <div>
          {mode === 1 && (
            <div className="panel calendar">
              <div className="between">
                <button
                  aria-label="Предыдущий месяц"
                  onClick={() => {
                    setOffset(offset - 1);
                    setFilter(null);
                  }}
                >
                  ←
                </button>
                <h3>
                  {start.toLocaleDateString("ru", {
                    month: "long",
                    year: "numeric",
                  })}
                </h3>
                <button
                  aria-label="Следующий месяц"
                  onClick={() => {
                    setOffset(offset + 1);
                    setFilter(null);
                  }}
                >
                  →
                </button>
              </div>
              <div className="month">
                {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((d) => (
                  <small key={d}>{d}</small>
                ))}
                {Array.from({ length: (start.getDay() + 6) % 7 }, (_, i) => (
                  <span key={"s" + i} />
                ))}
                {Array.from({ length: days }, (_, i) => {
                  let d = new Date(
                    start.getFullYear(),
                    start.getMonth(),
                    i + 1,
                  );
                  return (
                    <button
                      key={i}
                      className={
                        (filter === dayKey(d) ? "chosen " : "") +
                        (all.some((a) => dayKey(a.created_at) === dayKey(d))
                          ? "marked"
                          : "")
                      }
                      onClick={() => setFilter(dayKey(d))}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {(mode === 1 || online()) &&
            all.filter((x) => !filter || dayKey(x.created_at) === filter)
              .length === 0 && (
              <div className="panel">
                <h3>
                  {filter
                    ? "В этот день записей пока нет"
                    : "Здесь появятся твои записи"}
                </h3>
                <p>Отметь состояние или сохрани первую мысль.</p>
              </div>
            )}
          {all
            .filter((x) => !filter || dayKey(x.created_at) === filter)
            .map((x) => (
              <div className="panel entry" key={x.id}>
                {x.color && (
                  <i className="colorDay" style={{ background: x.color }} />
                )}
                {x.photos?.length > 0 && (
                  <div className="photos">
                    {x.photos.map((file, i) => (
                      <Photo key={i} file={file} />
                    ))}
                  </div>
                )}
                {x.mood !== undefined && (
                  <img src={img("mood" + x.mood)} alt="" />
                )}
                <div>
                  <small>
                    <CalendarDays /> {dateLabel(x.created_at)} ·{" "}
                    {new Date(x.created_at).toLocaleTimeString("ru", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </small>
                  <h3>
                    {x.body ||
                      moods[x.mood] ||
                      (x.color
                        ? "Цвет дня"
                        : x.photos.length > 1
                          ? "Коллаж"
                          : "Фото")}
                  </h3>
                  {x.mood !== undefined && (
                    <p>
                      <meter value={x.energy} min="0" max="100" />
                      Энергия {x.energy}% · Стресс {x.stress} из 5
                    </p>
                  )}
                </div>
              </div>
            ))}
          {mode === 0 && !online() && (
            <article className="panel entry example">
              <div className="photos">
                <img src={img("campus")} alt="Вечерние окна кампуса" />
                <img src={img("sky")} alt="Облака" />
                <img src={img("hero")} alt="Снимок заката" />
              </div>
              <div>
                <small>
                  <CalendarDays /> Пример коллажа
                </small>
                <h3>Последняя пара. В окнах ещё светло.</h3>
              </div>
            </article>
          )}
          {error && <p role="alert">{error}</p>}
        </div>
        <aside className="panel">
          <h2>Твой ритм</h2>
          <p>
            Твои состояния
            <br />
            за последние 7 дней.
          </p>
          <Rhythm entries={entries} weeks={stats ? 4 : 1} />
          <hr />
          <button className="lime" onClick={() => setStats(!stats)}>
            {stats ? "Свернуть" : "Смотреть всю статистику"}
          </button>
          {stats && (
            <p>
              Всего отметок — {entries.length}.{" "}
              {entries.length > 0 &&
                "Средняя энергия — " +
                  Math.round(
                    entries.reduce((sum, x) => sum + x.energy, 0) /
                      entries.length,
                  ) +
                  "%."}
            </p>
          )}
          <p>
            <small>Каждая запись помогает лучше понимать себя.</small>
          </p>
        </aside>
      </div>
    </>
  );
}
