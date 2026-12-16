import React, { useState, useEffect } from "react";
import { Back } from "../atoms/elements.jsx";
import { Options } from "../molecules/controls.jsx";
import { Post } from "../molecules/Post.jsx";
import { Plus, ChevronUp } from "lucide-react";
import { img, samplePosts } from "../model.js";
import { records, online } from "../data.js";
export function Community() {
  const [writing, setWriting] = useState(false);
  const [posts, setPosts] = useState([]),
    [body, setBody] = useState(""),
    [tag, setTag] = useState(1),
    [filter, setFilter] = useState(0),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  let tags = ["Все", "Учёба", "Усталость", "Поддержка"];
  useEffect(() => {
    records("posts")
      .then(setPosts)
      .catch((e) => setError(e.message));
  }, []);
  async function submit(e) {
    e.preventDefault();
    if (!body.trim() || busy) return;
    setBusy(true);
    try {
      let item = await records("posts", { body: body.trim(), tag: tags[tag] });
      setPosts((previous) => [item, ...previous]);
      setWriting(false);
      setBody("");
      setFilter(0);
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
      <div className="sectionHero">
        <h1>
          Быть собой
          <br />
          <em>можно и здесь.</em>
        </h1>
        <p>Анонимное сообщество без оценок и осуждения.</p>
      </div>
      <div className="feedBar">
        <Options items={tags} value={filter} onChange={setFilter} />
        <button
          className="lime"
          aria-expanded={writing}
          onClick={() => setWriting(!writing)}
        >
          {writing ? <ChevronUp /> : <Plus />}
          {writing ? "Свернуть" : "Поделиться"}
        </button>
      </div>
      <div className="columns">
        <div>
          {writing && (
            <form className="panel compose" onSubmit={submit}>
              <h2>Чем хочется поделиться?</h2>
              <textarea
                aria-label="Сообщение"
                maxLength="1500"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Напиши о том, что волнует…"
              />
              <label>
                Тема{" "}
                <select value={tag} onChange={(e) => setTag(+e.target.value)}>
                  {tags.slice(1).map((t, i) => (
                    <option key={t} value={i + 1}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
              <button className="lime" disabled={!body.trim() || busy}>
                {online() ? "Поделиться" : "Сохранить на устройстве"}
              </button>
              {!online() && (
                <small>
                  В демоверсии сообщение видно только в этом браузере.
                </small>
              )}
            </form>
          )}
          {error && <p role="alert">{error}</p>}
          {[...posts, ...samplePosts]
            .filter((post) => !filter || post.tag === tags[filter])
            .map((post) => (
              <Post key={post.id} post={post} />
            ))}
        </div>
        <aside className="panel blue">
          <img src={img("community")} alt="" />
          <h2>Здесь можно говорить о своём.</h2>
          <p>Без имён. Бережно к себе и другим участникам.</p>
        </aside>
      </div>
    </>
  );
}
