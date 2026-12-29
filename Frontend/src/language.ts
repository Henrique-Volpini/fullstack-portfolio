import { useSyncExternalStore } from "react";
import { texts as portuguese } from "./texts";
import { english } from "./texts.en";

const storageKey = "portfolio.language";
const listeners = new Set<() => void>();

function initialTexts() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === portuguese.locale) return portuguese;
    if (saved === english.locale) return english;
  } catch {
    // Com o armazenamento bloqueado, vale a preferência do navegador.
  }
  return /^pt(-|$)/i.test(navigator.language) ? portuguese : english;
}

let current = initialTexts();

export function getTexts() {
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTexts() {
  return useSyncExternalStore(subscribe, getTexts);
}

export function switchLanguage() {
  current = current === portuguese ? english : portuguese;
  try {
    localStorage.setItem(storageKey, current.locale);
  } catch {
    // A troca continua valendo nesta página.
  }
  listeners.forEach((listener) => listener());
}
