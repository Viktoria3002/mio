import React, { useState } from "react";
import { Options } from "../molecules/controls.jsx";
import { PracticeBanner } from "../organisms/banners.jsx";
import { practices } from "../model.js";
import { Clock3, Play, Target, Wind, PersonStanding } from "lucide-react";
export function Practices() {
  const [category, setCategory] = useState(0);
  const cats = ["Все", "Дыхание", "Тело", "Внимание"];
  return (
    <>
      <div className="practiceHeading">
        <h1 className="line">Практики</h1>
        <p>Быстрая разгрузка. Займёт 1–5 минут.</p>
      </div>
      <PracticeBanner catalog />
      <h2>Все практики</h2>
      <Options
        icons={[null, Wind, PersonStanding, Target]}
        items={cats}
        value={category}
        onChange={setCategory}
      />
      <div className="catalog">
        {practices
          .filter((p) => !category || p.type === cats[category])
          .map((p) => (
            <a key={p.id} href={"#/practice/" + p.id} className="panel">
              <div className={"illustration " + p.art} />
              <h3>
                {p.id === "ground" ? (
                  <>
                    Заземление
                    <br />
                    5–4–3–2–1
                  </>
                ) : (
                  p.title
                )}
              </h3>
              <span>
                <Clock3 />
                {p.min}{" "}
                {p.min === 1 ? "минута" : p.min === 5 ? "минут" : "минуты"}
              </span>
              <b>
                <Play fill="currentColor" />
              </b>
            </a>
          ))}
      </div>
    </>
  );
}
