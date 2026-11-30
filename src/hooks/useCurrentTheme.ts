"use client";

import { useSyncExternalStore } from "react";

export const THEME_CHANGE_EVENT = "themechange";

function lerTema(): "dark" | "light" {
  // Escuro é o padrão: só vira claro quando o atributo diz explicitamente "light".
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

function subscribe(onChange: () => void) {
  // O evento permite que o ThemeToggle atualize os gráficos de forma síncrona,
  // dentro da mesma transição visual; o observer cobre trocas feitas por outros meios.
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  window.addEventListener(THEME_CHANGE_EVENT, onChange);
  return () => {
    observer.disconnect();
    window.removeEventListener(THEME_CHANGE_EVENT, onChange);
  };
}

export function useCurrentTheme(): "dark" | "light" {
  return useSyncExternalStore(subscribe, lerTema, () => "dark");
}
