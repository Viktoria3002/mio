import React from "react";
import { dateLabel, img } from "../model.js";

export function Post({ post }) {
  return (
    <article className="panel post">
      <div className="byline">
        <span>{post.tag}</span>
        <small>
          Без имени · {post.art ? "Пример поста" : dateLabel(post.created_at)}
        </small>
      </div>
      {post.art && <img loading="lazy" src={img(post.art)} alt={post.alt} />}
      <p>{post.body}</p>
    </article>
  );
}
