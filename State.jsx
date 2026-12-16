import React, { useState, useRef, useLayoutEffect } from "react";
import { Link, Back } from "../atoms/elements.jsx";
import { Stepper, Options } from "../molecules/controls.jsx";
import { moods, img, go } from "../model.js";
import { records } from "../data.js";
import {
  ArrowLeft,
  ArrowRight,
  Clock3,
  Zap,
  Venus,
  Mars,
  Ellipsis,
  Wind,
} from "lucide-react";
export function State({ refresh }) {
  const [profile] = useState(() =>
    JSON.parse(localStorage.getItem("mio:profile") || "{}"),
  );
  function nextStep() {
    try {
      localStorage.setItem(
        "mio:profile",
        JSON.stringify({ age, gender, freq }),
      );
    } catch {
      setError("Браузер не разрешает сохранить данные.");
      return;
    }
    setStep(1);
  }
  let [step, setStep] = useState(0),
    [gender, setGender] = useState(profile.gender ?? null),
    [freq, setFreq] = useState(profile.freq ?? null),
    [age, setAge] = useState(profile.age || ""),
    [mood, setMood] = useState(null),
    [stress, setStress] = useState(null),
    [energy, setEnergy] = useState(50),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const progress = useRef(null);
  const previousStep = useRef(step);
  useLayoutEffect(() => {
    if (previousStep.current !== step) {
      progress.current.scrollIntoView({ block: "start" });
      previousStep.current = step;
    }
  }, [step]);
  async function save() {
    if (busy) return;
    if (mood === null || stress === null) {
      setError("Выбери настроение и уровень стресса.");
      return;
    }
    setBusy(true);
    try {
      await records("entries", {
        mood,
        stress: stress + 1,
        energy: Number(energy),
      });
      refresh();
      setStep(2);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Back />
      <div className="stateHero">
        <h1>
          Твоё
          <br />
          <em>состояние</em>
        </h1>
        <p>
          Небольшая пауза, чтобы понять, как ты себя
          <br className="wide" /> чувствуешь сейчас.
          <br />
          Займёт около 2 минут.
        </p>
        <img src={img("ribbon")} alt="" />
      </div>
      <div className="progress" ref={progress}>
        <Stepper step={step} />
      </div>
      {step === 0 ? (
        <div className="panel form about">
          <h2>Расскажи немного о себе</h2>
          <p>Ответы по желанию. Они останутся в этом браузере.</p>
          <img className="clip" src={img("clipboard")} alt="" />
          <label className="field">
            Возраст
            <select value={age} onChange={(e) => setAge(e.target.value)}>
              <option value="">Выбери возраст</option>
              {["До 18", "18–20", "21–23", "24 и старше"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <h3>Пол</h3>
          <Options
            icons={[Venus, Mars, Ellipsis]}
            items={["Женский", "Мужской", "Другое"]}
            value={gender}
            onChange={setGender}
          />
          <h3>Как часто ты отмечаешь своё состояние?</h3>
          <Options
            items={["Впервые", "Раз в месяц", "Регулярно"]}
            value={freq}
            onChange={setFreq}
          />
        </div>
      ) : step === 1 ? (
        <div className="panel form">
          <h2>Какое у тебя сейчас настроение?</h2>
          <p>Выбери, что ближе всего.</p>
          <div className="moods">
            {moods.map((m, i) => (
              <button
                key={m}
                className={mood === i ? "selected" : ""}
                onClick={() => setMood(i)}
                aria-pressed={mood === i}
              >
                <img alt="" src={img("mood" + i)} />
                {m}
              </button>
            ))}
          </div>
          <hr />
          <h2>Какой сейчас уровень стресса?</h2>
          <p>Оцени по шкале.</p>
          <Options
            items={[
              "1 · Нет стресса",
              "2 · Низкий",
              "3 · Умеренный",
              "4 · Высокий",
              "5 · Очень высокий",
            ]}
            value={stress}
            onChange={setStress}
          />
          <hr />
          <label className="field">
            <h2>Сколько у тебя сейчас энергии?</h2>
            <p>Выбери уровень · {energy}%</p>
            <span className="energy">
              <Zap fill="currentColor" />
              <input
                type="range"
                style={{ "--energy": energy + "%" }}
                min="0"
                max="100"
                value={energy}
                onChange={(e) => setEnergy(+e.target.value)}
              />
              <Zap fill="currentColor" />
            </span>
          </label>
        </div>
      ) : (
        <div className="panel form result">
          <div>
            <img src={img("cloud")} alt="" />
            <article>
              <h2>Время для небольшой паузы.</h2>
              <p>
                Если хочется, попробуй ненадолго переключить внимание на себя.
              </p>
            </article>
          </div>
          <div>
            <img src={img("play")} alt="" />
            <article>
              <h2>Попробуй дыхание по квадрату (2 минуты)</h2>
              <p>
                Простая дыхательная практика, которая поможет сделать паузу и
                сосредоточиться на дыхании.
              </p>
              <small>
                <span>
                  <Clock3 />2 минуты
                </span>
                <span>
                  <Wind />
                  Дыхательная практика
                </span>
              </small>
            </article>
          </div>
          <Link to="practice/breath" accent>
            Выполнить практику
            <ArrowRight />
          </Link>
          <Link to="home">Вернуться на главную</Link>
          <a className="skip" href="#/diary">
            Пропустить
          </a>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      {step < 2 && (
        <div className="between">
          <button onClick={() => (step ? setStep(0) : go("home"))}>
            <ArrowLeft />
            Назад
          </button>
          <button
            className="lime"
            disabled={busy}
            onClick={() => (step ? save() : nextStep())}
          >
            {busy ? "Сохраняем…" : "Далее →"}
          </button>
        </div>
      )}
    </>
  );
}
