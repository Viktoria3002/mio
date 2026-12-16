import React, { useState, useEffect } from "react";
import { Link } from "../atoms/elements.jsx";
import { ArrowLeft, Volume2, VolumeX, Play, Pause } from "lucide-react";
export function Finish({ practice }) {
  const [answer, setAnswer] = useState(null);
  return (
    <div className="panel completed">
      <div className="lotus" />
      <div>
        <h1 className="line">Ты справился!</h1>
        <p>Как ты сейчас? Стало легче?</p>
        {answer === null ? (
          <>
            <button className="lime" onClick={() => setAnswer(true)}>
              Да, отпустило
            </button>
            <button onClick={() => setAnswer(false)}>
              Нет, всё ещё тревожно
            </button>
          </>
        ) : (
          <>
            <p>
              {answer
                ? "Запомни, что тебе помогло."
                : "Можно попробовать другую практику или поделиться переживаниями."}
            </p>
            <Link to={answer ? "diary" : "community"} accent>
              {answer ? "Перейти в дневник" : "Сообщество"}
            </Link>
          </>
        )}
        <div className="divider">
          <div className="lotus" />
        </div>
        {practice === "ground" ? (
          <Link to="practices">Все практики</Link>
        ) : (
          <Link to="practice/ground">
            <Play fill="currentColor" />
            Попробуй заземление 5–4–3–2–1
          </Link>
        )}
      </div>
    </div>
  );
}
function clock(seconds) {
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}
export function Practice({ p }) {
  const total = p.min * 60;
  const [elapsed, setElapsed] = useState(0),
    [running, setRunning] = useState(false),
    [sound, setSound] = useState(false);
  const audio = React.useRef(null);
  const phase = Math.floor(elapsed / p.seconds) % p.steps.length;
  function enableAudio() {
    if (!audio.current) audio.current = new AudioContext();
    audio.current.resume();
  }
  useEffect(
    () => () => {
      audio.current?.close();
    },
    [],
  );
  useEffect(() => {
    if (!running) return;
    const start = performance.now() - elapsed * 1000;
    const timer = setInterval(() => {
      const time = Math.min(total, (performance.now() - start) / 1000);
      setElapsed(time);
      if (time >= total) setRunning(false);
    }, 50);
    return () => clearInterval(timer);
  }, [running, total]);
  useEffect(() => {
    const ctx = audio.current;
    if (!sound || !running || !ctx) return;
    const tone = ctx.createOscillator(),
      volume = ctx.createGain();
    tone.frequency.value = [392, 440, 330, 294, 392][phase];
    const now = ctx.currentTime;
    volume.gain.setValueAtTime(0, now);
    volume.gain.linearRampToValueAtTime(0.06, now + 0.04);
    volume.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
    tone.connect(volume).connect(ctx.destination);
    tone.start();
    tone.stop(now + 1.6);
    return () => tone.disconnect();
  }, [sound, running, phase]);
  useEffect(() => {
    if (elapsed >= total) window.scrollTo(0, 0);
  }, [elapsed >= total]);
  if (elapsed >= total) return <Finish practice={p.id} />;
  const breathing = p.id === "breath";
  return (
    <div className="exercise">
      <a className="btn" aria-label="Все практики" href="#/practices">
        <ArrowLeft />
      </a>
      <div className="track">
        <div className="glassFrame" />
        <span
          className="orb"
          style={{
            offsetDistance: ((elapsed / (4 * p.seconds)) % 1) * 100 + "%",
          }}
        />
        <strong className={breathing ? "" : "instruction"}>
          {p.steps[phase]}
        </strong>
        <span>{p.seconds - (Math.floor(elapsed) % p.seconds)} сек</span>
      </div>
      <article>
        <div className="controls">
          <output>
            {clock(Math.floor(elapsed))} <span>/ {clock(total)}</span>
          </output>
          <button
            aria-label={
              running
                ? "Приостановить"
                : elapsed
                  ? "Продолжить"
                  : "Начать практику"
            }
            onClick={() => {
              if (p.id === "audio" && !elapsed) {
                enableAudio();
                setSound(true);
              }
              setRunning(!running);
            }}
          >
            {running ? (
              <Pause fill="currentColor" />
            ) : (
              <Play fill="currentColor" />
            )}
          </button>
          <button
            aria-label={sound ? "Выключить звук" : "Включить звук"}
            aria-pressed={sound}
            onClick={() => {
              if (!sound) enableAudio();
              setSound(!sound);
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
        </div>
        <h1>
          {breathing ? (
            <>
              Дыхание
              <br />
              <span className="line">по квадрату</span>
            </>
          ) : (
            p.title
          )}
        </h1>
        <p>
          {breathing ? (
            <>
              Дыши спокойно и следуй за кругом.
              <br />
              Каждый этап — 2 секунды.
            </>
          ) : (
            p.steps[phase]
          )}
        </p>
        {breathing && (
          <div className="phases">
            {p.steps.map((label, i) => (
              <span key={i} className={phase === i ? "current" : ""}>
                {label}
              </span>
            ))}
          </div>
        )}
        <button
          onClick={() => {
            setRunning(false);
            setElapsed(total);
          }}
        >
          Завершить
        </button>
      </article>
    </div>
  );
}
