"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./collection-filter.css";

// Filtro por servicio. Sin JS no se muestra y la lista queda completa. Marca
// data-filter en la lista; el CSS oculta los elementos de otros servicios.
// Un indicador se desliza entre opciones (150 ms de color, movimiento suave).
export function CollectionFilter({
  target,
  label,
  allLabel,
  options,
}: {
  target: string;
  label: string;
  allLabel: string;
  options: readonly { value: string; label: string }[];
}) {
  const [value, setValue] = useState("");
  const [ready, setReady] = useState(false);
  const group = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    const list = document.getElementById(target);
    if (!list) return;
    if (value) list.dataset.filter = value;
    else delete list.dataset.filter;
  }, [target, value]);
  useLayoutEffect(() => {
    const measure = () => {
      const active = group.current?.querySelector<HTMLElement>(
        "[aria-pressed=true]",
      );
      if (active)
        setIndicator({
          x: active.offsetLeft,
          y: active.offsetTop,
          w: active.offsetWidth,
          h: active.offsetHeight,
        });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [value, ready]);
  if (!ready) return null;
  const all = [{ value: "", label: allLabel }, ...options];
  return (
    <div
      className="collection-filter"
      role="group"
      aria-label={label}
      ref={group}
    >
      {indicator && (
        <span
          className="collection-filter-indicator"
          aria-hidden="true"
          style={{
            transform: `translate(${indicator.x}px, ${indicator.y}px)`,
            width: indicator.w,
            height: indicator.h,
          }}
        />
      )}
      {all.map((option) => (
        <button
          key={option.value || "todos"}
          type="button"
          aria-pressed={value === option.value}
          aria-controls={target}
          onClick={() => setValue(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
