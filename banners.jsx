import React from "react";
import { Link } from "../atoms/elements.jsx";
import { ArrowRight, Play } from "lucide-react";
export function PracticeBanner({ catalog = false }) {
  const headline = catalog ? (
    <>
      Накрывает?
      <br />
      Нажми на паузу.
    </>
  ) : (
    <>
      Нажми на паузу.
      <br />
      Вернись к себе.
    </>
  );
  if (catalog)
    return (
      <section className="sky quick">
        <h2>{headline}</h2>
        <div className="actions">
          <Link to="practice/breath">
            <Play fill="currentColor" />
            Дыхание по квадрату
          </Link>
          <Link to="practice/ground">
            <Play fill="currentColor" />
            Заземление 5–4–3–2–1
          </Link>
        </div>
      </section>
    );
  return (
    <a href="#/practice/breath" className="sky banner">
      <h2>{headline}</h2>
      <span className="btn">
        Практика
        <ArrowRight />
      </span>
      <div className="glassCloud">
        <Play fill="currentColor" />
      </div>
    </a>
  );
}
export function Campus() {
  return (
    <a href="#/community" className="panel campus">
      <span>Без имён</span>
      <h2>
        Быть собой
        <br />
        можно и здесь.
      </h2>
      <p>
        Поддержка анонимная
        <br />и без осуждения.
      </p>
    </a>
  );
}
