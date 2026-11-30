"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Sun, Moon } from "lucide-react";
import { THEME_CHANGE_EVENT } from "../hooks/useCurrentTheme";

const subscribe = () => () => {};
const DURACAO_MS = 400;

type Tema = "dark" | "light";

function temaSalvo(): Tema {
  try {
    return localStorage.getItem("theme") === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function aplicarTema(tema: Tema) {
  document.documentElement.setAttribute("data-theme", tema);
  try {
    localStorage.setItem("theme", tema);
  } catch {
    // Armazenamento bloqueado: o tema vale só nesta sessão.
  }
  // Avisa os gráficos (useCurrentTheme) dentro da mesma transição.
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

export function ThemeToggle() {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const [theme, setTheme] = useState<Tema>(() =>
    typeof document === "undefined" ? "dark" : temaSalvo(),
  );
  const botaoRef = useRef<HTMLButtonElement>(null);
  const emTransicao = useRef(false);

  function toggle() {
    if (emTransicao.current) return;
    const next: Tema = theme === "dark" ? "light" : "dark";
    const trocar = () => flushSync(() => {
      setTheme(next);
      aplicarTema(next);
    });

    const botao = botaoRef.current;
    const semAnimacao =
      typeof document.startViewTransition !== "function" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !botao;
    if (semAnimacao || !botao) {
      trocar();
      return;
    }

    // Origem do círculo = centro do botão, em pixels CSS (já considera zoom/escala do Windows).
    const r = botao.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const raio = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    const root = document.documentElement;
    emTransicao.current = true;
    root.classList.add("theme-switching");
    const limpar = () => {
      root.classList.remove("theme-switching");
      emTransicao.current = false;
    };

    try {
      const transicao = document.startViewTransition(trocar);
      transicao.ready
        .then(() => {
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${raio}px at ${x}px ${y}px)`] },
            { duration: DURACAO_MS, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" },
          );
        })
        .catch(() => {});
      transicao.finished.then(limpar, limpar);
    } catch {
      limpar();
      trocar();
    }
  }

  if (!mounted) return <div className="h-6 w-6" aria-hidden />;

  return (
    <button
      ref={botaoRef}
      onClick={toggle}
      aria-label={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
      title={theme === "dark" ? "Tema claro" : "Tema escuro"}
      className="flex h-6 w-6 items-center justify-center rounded-full transition"
      style={{ color: "var(--text-secondary)" }}
      onMouseEnter={(e) => { e.currentTarget.style.color = "var(--brand-primary)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-secondary)"; }}
    >
      {theme === "dark" ? <Sun className="h-3 w-3" aria-hidden /> : <Moon className="h-3 w-3" aria-hidden />}
    </button>
  );
}
