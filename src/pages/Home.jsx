import React from "react";
import { Link } from "../atoms/elements.jsx";
import { Rhythm } from "../molecules/controls.jsx";
import { PracticeBanner, Campus } from "../organisms/banners.jsx";
import { img } from "../model.js";
import { ArrowRight, ChartNoAxesColumn } from "lucide-react";
const services = [
  ["state", "status", "Состояние", "10 секунд для себя"],
  ["practices", "practice", "Практики", "Быстрая разгрузка"],
  ["diary", "diary", "Дневник", "Мысли, идеи, заметки"],
  ["community", "community", "Сообщество", "Говори без оценки"],
];
export function Home({ entries }) {
  return (
    <>
      <div className="hero">
        <div>
          <h1>
            Как ты
            <br />
            <em>сегодня?</em>
          </h1>
          <p>
            Заметить своё состояние.
            <br />
            Снизить напряжение.
            <br />
            Поддержать себя.
          </p>
          <div className="actions">
            <Link to="state" accent>
              Отметить состояние
              <ArrowRight />
            </Link>
            <Link to="practices">
              Все практики
              <ArrowRight />
            </Link>
          </div>
        </div>
        <img
          className="heroArt"
          src={img("hero")}
          alt="Снимок заката, смайлик и стеклянная звезда MIO"
        />
      </div>
      <section>
        <h2>Всё нужное. Ничего лишнего.</h2>
        <div className="services">
          {services.map(([k, a, l, sub]) => (
            <a href={"#/" + k} key={k} className={"service " + a}>
              <img src={img(a)} alt="" />
              <strong>{l}</strong>
              <span>{sub}</span>
              <b>
                <ArrowRight />
              </b>
            </a>
          ))}
        </div>
      </section>
      <PracticeBanner />
      <div className="homeBottom">
        <a href="#/diary" className="panel rhythm">
          <ChartNoAxesColumn className="chart" />
          <h2>Твой ритм</h2>
          <p>Последние три недели</p>
          <Rhythm entries={entries} weeks={3} />
          <small className="legend">
            <span>ровно</span>
            <span>нагрузка</span>
            <span>напряжённо</span>
          </small>
        </a>
        <Campus />
      </div>
    </>
  );
}
