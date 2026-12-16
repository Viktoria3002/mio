import React, { useState, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
export function Logo() {
  return (
    <a className="logo" href="#/home" aria-label="MIO — главная">
      mio<span>.</span>
    </a>
  );
}
export function Link({ to, children, accent = false }) {
  return (
    <a className={"btn " + (accent ? "lime" : "")} href={"#/" + to}>
      {children}
    </a>
  );
}
export function Back() {
  return (
    <Link to="home">
      <ArrowLeft />
      Главная
    </Link>
  );
}
export function Photo({ file }) {
  const [url, setUrl] = useState();
  useEffect(() => {
    const src = URL.createObjectURL(file);
    setUrl(src);
    return () => URL.revokeObjectURL(src);
  }, [file]);
  return <img alt="Фотография из дневника" src={url} />;
}
