import React, { useState, useEffect } from "react";
import { Logo } from "../atoms/elements.jsx";
import { User, Menu, X } from "lucide-react";
const nav = [
  ["state", "Состояние"],
  ["practices", "Практики"],
  ["diary", "Дневник"],
  ["community", "Сообщество"],
];
export function Header({ page }) {
  const [menu, show] = useState(false);
  useEffect(() => show(false), [page]);
  return (
    <header>
      <Logo />
      <button
        className="menub"
        onClick={() => show(!menu)}
        aria-expanded={menu}
      >
        {menu ? <X /> : <Menu />}Меню
      </button>
      <nav onClick={() => show(false)} className={menu ? "open" : ""}>
        {nav.map(([k, l]) => (
          <a
            key={k}
            className={
              page === k ||
              (page === "practice" && k === "practices") ||
              (page === "home" && k === "state")
                ? "active"
                : ""
            }
            href={"#/" + k}
          >
            {l}
          </a>
        ))}
        <a href="#/profile" className="mobileProfile">
          Мой профиль
        </a>
      </nav>
      <a href="#/profile" className="profile">
        <User fill="currentColor" /> Мой профиль
      </a>
    </header>
  );
}
export function Footer() {
  return (
    <footer>
      <Logo />
      <span>Забота о себе — без оценок и диагнозов.</span>
      <small>MIO</small>
    </footer>
  );
}
