import { useState } from "react";
import { flushSync } from "react-dom";
import { useTexts } from "../../language";

const THEMES = ["noite", "cianotipo", "prancheta", "anil"] as const;

type ThemeId = (typeof THEMES)[number];

const THEME_STORAGE_KEY = "portfolio.theme";

// Lê o tema ativo no atributo data-theme do html, com Azul-noite como padrão.
function readTheme(): ThemeId {
  const current = THEMES.find((id) => id === document.documentElement.dataset.theme);
  return current ?? "noite";
}

// Aplica o tema no html e o salva no localStorage; sem armazenamento, vale só até recarregar.
function applyTheme(id: ThemeId) {
  if (id === "noite") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = id;

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, id);
  } catch {
  }
}

// Botão que alterna entre os temas do site.
function ThemeToggle() {
  const [themeId, setThemeId] = useState<ThemeId>(readTheme);
  const texts = useTexts();
  const index = THEMES.indexOf(themeId);
  const current = THEMES[index];
  const next = THEMES[(index + 1) % THEMES.length];

  // Troca para o próximo tema, com transição de visualização quando o navegador suporta.
  const changeTheme = () => {
    // Aplica o tema e atualiza o estado de forma síncrona.
    const update = () =>
      flushSync(() => {
        applyTheme(next);
        setThemeId(next);
      });

    if ("startViewTransition" in document) document.startViewTransition(update);
    else update();
  };

  return (
    <button
      className="home-nav-link theme-toggle"
      type="button"
      onClick={changeTheme}
      aria-label={texts.theme.label(texts.theme.names[current], texts.theme.names[next])}
      title={texts.theme.title(texts.theme.names[next])}
    >
      <span
        className="theme-toggle-dot"
        style={{ background: `var(--swatch-${current})` }}
        aria-hidden="true"
      />
      {/* Rótulos de todos os temas sobrepostos, para o botão manter largura fixa. */}
      <span className="theme-toggle-label" aria-hidden="true">
        {THEMES.map((theme) => (
          <span key={theme} data-active={theme === themeId}>
            {texts.theme.names[theme]}
          </span>
        ))}
      </span>
    </button>
  );
}

export default ThemeToggle;
