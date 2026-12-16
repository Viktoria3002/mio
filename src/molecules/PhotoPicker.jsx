import React, { useEffect, useRef, useState } from "react";
import { ImagePlus, X, RefreshCw } from "lucide-react";
import { Photo } from "../atoms/elements.jsx";

const accepted = ["image/jpeg", "image/png", "image/webp"];

export function PhotoPicker({
  multiple,
  files,
  onChange,
  disabled,
  reading,
  setReading,
}) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const revision = useRef(0);
  useEffect(
    () => () => {
      revision.current++;
    },
    [],
  );
  const limit = multiple ? 4 : 1;
  const full = multiple && files.length === limit;
  async function add(list) {
    if (disabled || reading || !list.length) return;
    const incoming = Array.from(list);
    const next = multiple ? [...files, ...incoming] : incoming;
    if (next.length > limit) {
      setError(
        multiple
          ? "В коллаже может быть до четырёх фото."
          : "Выбери только одно фото.",
      );
      return;
    }
    if (incoming.some((file) => !accepted.includes(file.type))) {
      setError("Выбери изображение в формате JPG, PNG или WebP.");
      return;
    }
    const current = ++revision.current;
    setReading(true);
    try {
      for (const file of incoming) {
        const source = URL.createObjectURL(file);
        try {
          const image = new Image();
          image.src = source;
          await image.decode();
        } finally {
          URL.revokeObjectURL(source);
        }
      }
      if (current === revision.current) {
        onChange(next);
        setError("");
      }
    } catch {
      setError("Не удалось открыть изображение. Попробуй другое фото.");
    } finally {
      setReading(false);
    }
  }
  return (
    <div
      className={"picker" + (dragging ? " dragging" : "")}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        add(e.dataTransfer.files);
      }}
    >
      {files.length > 0 && (
        <div className="previews">
          {files.map((file, index) => (
            <div key={index}>
              <Photo file={file} />
              <button
                type="button"
                aria-label={"Убрать фото " + (index + 1)}
                disabled={reading || disabled}
                onClick={() => {
                  onChange(files.filter((_, i) => i !== index));
                  setError("");
                }}
              >
                <X />
              </button>
            </div>
          ))}
        </div>
      )}
      {!full && (
        <label className="btn lime upload">
          {files.length && !multiple ? <RefreshCw /> : <ImagePlus />}
          {reading
            ? "Проверяем фото…"
            : !files.length
              ? multiple
                ? "Выбрать фотографии"
                : "Выбрать фото"
              : multiple
                ? "Добавить ещё"
                : "Заменить фото"}
          <input
            type="file"
            disabled={reading || disabled}
            multiple={multiple}
            accept={accepted.join(",")}
            onChange={(e) => {
              add(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      )}
      <small aria-live="polite">
        {multiple
          ? "Выбрано " + files.length + " из 4 · минимум 2 фото"
          : "JPG, PNG или WebP"}
        {!full && <span className="dragHint"> · Можно перетащить сюда</span>}
      </small>
      {error && <small role="alert">{error}</small>}
    </div>
  );
}
