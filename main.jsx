import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { initialize, records, online } from "./data.js";
import { Header, Footer } from "./organisms/layout.jsx";
import { Link, Back } from "./atoms/elements.jsx";
import { practices } from "./model.js";
import { Home } from "./pages/Home.jsx";
import { State } from "./pages/State.jsx";
import { Practices } from "./pages/Practices.jsx";
import { Practice } from "./pages/Practice.jsx";
import { Diary } from "./pages/Diary.jsx";
import { Community } from "./pages/Community.jsx";
const getRoute = () => location.hash.replace(/^#\/?/, "") || "home";
function App() {
  const [route, setRoute] = useState(getRoute),
    [entries, setEntries] = useState([]),
    [error, setError] = useState("");
  function refresh() {
    records("entries")
      .then(setEntries)
      .catch((e) => setError(e.message));
  }
  useEffect(() => {
    refresh();
    const move = () => {
      setRoute(getRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", move);
    return () => window.removeEventListener("hashchange", move);
  }, []);
  let [page, id] = route.split("/");
  let views = {
    home: <Home entries={entries} />,
    state: <State refresh={refresh} />,
    practices: <Practices />,
    practice: (
      <Practice
        key={id}
        p={practices.find((p) => p.id === id) || practices[0]}
      />
    ),
    diary: <Diary entries={entries} />,
    community: <Community />,
    profile: (
      <>
        <Back />
        <div className="sectionHero">
          <h1>Мой профиль</h1>
          <p>
            {online()
              ? "Твоя анонимная сессия MIO."
              : "Твоё пространство в этом браузере."}
          </p>
        </div>
        <div className="panel">
          <h2>Мои записи</h2>
          <p>
            Отметок состояния: {entries.length}.{" "}
            {online()
              ? "Дневник доступен только тебе."
              : "Дневник хранится на этом устройстве."}
          </p>
          <Link to="diary" accent>
            Открыть дневник　→
          </Link>
        </div>
      </>
    ),
  };
  return (
    <div className="shell">
      <Header page={page} />
      <main>
        {error && <p role="alert">{error}</p>}
        {views[page] || views.home}
      </main>
      <Footer />
    </div>
  );
}
initialize().finally(() =>
  createRoot(document.getElementById("root")).render(<App />),
);
