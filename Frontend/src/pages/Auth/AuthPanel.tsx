import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Chat from "../Chat/Chat";
import { apiUrl } from "../Chat/chatApi";
import { getTexts, useTexts } from "../../language";
import GoogleSignIn from "./GoogleSignIn";
import "./AuthPanel.css";

// Aba exibida no painel de acesso.
type AuthView = "login" | "cadastro";
// Qual envio está em andamento, ou idle quando não há nenhum.
type SubmitState = "idle" | AuthView | "google";
// Aviso exibido abaixo do formulário.
type AuthNotice = { type: "error" | "warning"; message: string };

const TOKEN_STORAGE_KEY = "portfolio.chat.token";
const MAX_GOOGLE_CREDENTIAL_LENGTH = 8192;
const HEALTH_TIMEOUT_MS = 10000;
const HEALTH_RETRY_MS = 30000;
const HEALTH_MIN_NOTICE_MS = 1200;

// Consulta o /servidor/ e diz se o servidor respondeu ok; qualquer falha conta como fora do ar.
// Não é /health/: a lista EasyPrivacy dos bloqueadores de anúncio bloqueia onrender.com/health.
async function checkServerHealth(signal: AbortSignal): Promise<boolean> {
  try {
    const response = await fetch(`${apiUrl}/servidor/`, { credentials: "omit", signal });
    const data: unknown = await response.json().catch(() => null);
    return response.ok && !!data && typeof data === "object" && "status" in data && data.status === "ok";
  } catch {
    return false;
  }
}

// Lê o token de acesso salvo na sessionStorage, ou null se indisponível.
function readStoredToken(): string | null {
  try {
    return window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

// Salva ou remove o token na sessionStorage; sem armazenamento, a sessão vale só até recarregar.
function storeToken(token: string | null) {
  try {
    if (token) window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    else window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
  }
}

// Converte a falha do login com Google em mensagem amigável.
function describeGoogleStatus(status: number, data: unknown, retryAfter: string | null): string {
  const texts = getTexts();
  if (status === 401) {
    const detail = data && typeof data === "object" && "detail" in data ? data.detail : null;
    return texts.locale === "pt-BR" && typeof detail === "string" && detail.trim()
      ? detail
      : texts.auth.google.rejected;
  }
  if (status === 429) {
    const seconds = Number.parseInt(retryAfter ?? "", 10);
    return Number.isFinite(seconds) && seconds > 0
      ? texts.auth.google.tooManyAttemptsIn(seconds)
      : texts.auth.google.tooManyAttempts;
  }
  if (status >= 500) return texts.auth.google.unavailable;
  if (status === 400 || status === 415) {
    return texts.auth.google.invalidCredential;
  }
  return texts.auth.google.failed;
}

// Envia login, cadastro ou login Google à API e devolve o JSON, traduzindo erros em mensagens.
async function sendAuthRequest(
  endpoint: "login" | "usuarios" | "login/google",
  data: { username: string; password: string; email?: string } | { credential: string },
  signal: AbortSignal,
): Promise<Record<string, unknown>> {
  const response = await fetch(`${apiUrl}/${endpoint}/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "omit",
    body: JSON.stringify(data),
    signal,
  });
  const result: unknown = await response.json().catch(() => null);
  signal.throwIfAborted();

  const texts = getTexts();
  if (!response.ok) {
    if (endpoint === "login/google") {
      throw new Error(describeGoogleStatus(response.status, result, response.headers.get("Retry-After")));
    }

    if (response.status >= 500) {
      throw new Error(texts.auth.serverUnavailable);
    }

    if (response.status === 401) throw new Error(texts.auth.invalidLogin);
    if (response.status === 429 && endpoint === "login") throw new Error(texts.auth.blockedLogin);

    const labels: Record<string, string> = {
      ...texts.auth.fieldErrorPrefixes,
      non_field_errors: "",
      erro: "",
      detail: "",
    };
    const messages = result && typeof result === "object"
      ? Object.entries(result).flatMap(([field, value]) => {
          if (!Object.hasOwn(labels, field)) return [];
          const errors: unknown[] = Array.isArray(value) ? value : [value];
          if (texts.locale === "en-US") {
            if (field === "username") {
              const taken = errors.some((error) => typeof error === "string" && /j[aá] (existe|está em uso)/i.test(error));
              return [taken ? texts.auth.usernameTaken : texts.auth.invalidUsername];
            }
            if (field === "password") return [texts.auth.invalidPassword];
            if (field === "email") return [texts.auth.invalidEmail];
            return [];
          }
          return errors
            .filter((error): error is string => typeof error === "string")
            .map((error) => `${labels[field]}${error}`);
        })
      : [];

    throw new Error(messages.join(" ") || texts.auth.requestFailed);
  }

  if (!result || typeof result !== "object" || Array.isArray(result)) {
    throw new Error(texts.auth.invalidResponse);
  }

  return result as Record<string, unknown>;
}

// Escolhe o elemento do chat que recebe o foco: o campo de mensagem (com mouse) ou o botão fechar.
function chatFocusTarget(root: HTMLElement | null): HTMLElement | null {
  if (!root) return null;
  const composer = window.matchMedia("(pointer: fine)").matches
    ? root.querySelector<HTMLElement>(".chat [data-autofocus]:not(:disabled)")
    : null;
  return composer ?? root.querySelector<HTMLElement>(".chat-close");
}

// Painel flutuante de acesso: prévia, diálogo de login e cadastro e, autenticado, o chat.
function AuthPanel() {
  const texts = useTexts();
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<AuthView>("login");
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [notice, setNotice] = useState<AuthNotice | null>(null);
  const [prefilledUsername, setPrefilledUsername] = useState("");
  const [accessToken, setAccessToken] = useState<string | null>(readStoredToken);
  const [minimized, setMinimized] = useState(() => window.matchMedia("(max-width: 680px)").matches);
  const [expired, setExpired] = useState(false);
  const [serverOk, setServerOk] = useState(false);
  const openButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const previousPosition = useRef<DOMRect | null>(null);
  const flipDuration = useRef(700);
  const contentWasOpen = useRef(false);
  const request = useRef<AbortController | null>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const isAuthenticated = accessToken !== null;
  const isSubmitting = submitState !== "idle";

  useEffect(() => () => {
    request.current?.abort();
    request.current = null;
  }, []);

  // Ao entrar no site consulta o /servidor/, com prazo de 10 s; sem ok, tenta de novo a cada 30 s e para no primeiro ok.
  useEffect(() => {
    const startedAt = performance.now();
    let stopped = false;
    let controller: AbortController | null = null;
    let timer = 0;

    const check = async () => {
      const attempt = new AbortController();
      controller = attempt;
      const timeout = window.setTimeout(() => attempt.abort(), HEALTH_TIMEOUT_MS);
      const ok = await checkServerHealth(attempt.signal);
      window.clearTimeout(timeout);
      if (stopped) return;
      // O aviso fica ao menos 1,2 s, para a animação do ok não se perder na entrada da página.
      timer = ok
        ? window.setTimeout(() => setServerOk(true), Math.max(0, startedAt + HEALTH_MIN_NOTICE_MS - performance.now()))
        : window.setTimeout(check, HEALTH_RETRY_MS);
    };

    void check();
    return () => {
      stopped = true;
      controller?.abort();
      window.clearTimeout(timer);
    };
  }, []);

  // No ok do servidor, o painel fechado e deslogado dá um salto para convidar o visitante a testar.
  useEffect(() => {
    const element = panel.current;
    if (!serverOk || !element || element.dataset.open === "true" || element.dataset.auth === "true") return;
    element.animate(
      [
        { transform: "translateY(0)", easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
        { transform: "translateY(-14px)", offset: 0.38, easing: "cubic-bezier(0.5, 0, 0.75, 0.4)" },
        { transform: "translateY(3px)", offset: 0.72, easing: "cubic-bezier(0.25, 0.6, 0.4, 1)" },
        { transform: "translateY(0)" },
      ],
      { duration: 820 },
    );
  }, [serverOk]);

  useEffect(() => {
    // O botão Sair some junto com o chat; sem levar o foco ao diálogo, Esc e Tab deixam de funcionar.
    if (notice?.type === "warning") closeButton.current?.focus({ preventScroll: true });
    if (notice) feedback.current?.scrollIntoView({ block: "nearest" });
  }, [notice]);

  useLayoutEffect(() => {
    const element = panel.current;
    const from = previousPosition.current;
    previousPosition.current = null;
    if (!element || !from) return;

    const to = element.getBoundingClientRect();
    const animation = element.animate(
      [
        { left: `${from.left}px`, top: `${from.top}px`, right: "auto", bottom: "auto", width: `${from.width}px`, height: `${from.height}px`, transform: "none" },
        { left: `${to.left}px`, top: `${to.top}px`, right: "auto", bottom: "auto", width: `${to.width}px`, height: `${to.height}px`, transform: "none" },
      ],
      {
        duration: flipDuration.current,
        easing: "cubic-bezier(0.35, 0, 0.18, 1)",
      },
    );

    return () => animation.cancel();
  }, [isOpen, minimized]);

  useLayoutEffect(() => {
    const opening = isOpen && !contentWasOpen.current;
    contentWasOpen.current = isOpen;
    if (!isOpen || !panel.current) return;

    const elements = panel.current.querySelectorAll<HTMLElement>(
      ".auth-panel-heading, .auth-panel-google, .auth-panel-field",
    );
    const animations = Array.from(elements, (element, index) => element.animate(
      [
        { opacity: 0, transform: `translate(${index === 0 ? 0 : view === "cadastro" ? 28 : -28}px, 16px)` },
        { opacity: 1, transform: "translate(0, 0)" },
      ],
      {
        duration: index === 0 ? 480 : 620,
        delay: (opening ? 360 : 0) + (index === 0 ? 0 : 70 + (index - 1) * 100),
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "backwards",
      },
    ));

    return () => animations.forEach((animation) => animation.cancel());
  }, [isOpen, view, isAuthenticated]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const section = panel.current;
    const trigger = openButton.current;
    document.body.style.overflow = "hidden";
    const page = document.querySelectorAll(".home-header, .home");
    page.forEach((element) => element.setAttribute("inert", ""));
    const focusTimer = window.setTimeout(() => {
      if (document.activeElement === trigger || !section?.contains(document.activeElement)) {
        (chatFocusTarget(section) ?? closeButton.current)?.focus();
      }
    }, 700);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      page.forEach((element) => element.removeAttribute("inert"));
      (trigger ?? section?.querySelector<HTMLElement>(`[aria-label="${texts.chat.expand}"]`))?.focus();
    };
  }, [isOpen, texts]);

  // Abre o painel em tela cheia e reinicia formulário e avisos.
  const openPanel = () => {
    flipDuration.current = 700;
    previousPosition.current = panel.current?.getBoundingClientRect() ?? null;
    setView("login");
    setSubmitState("idle");
    setNotice(expired ? { type: "error", message: texts.auth.sessionExpired } : null);
    setExpired(false);
    setPrefilledUsername("");
    panel.current?.querySelector<HTMLFormElement>("form")?.reset();
    setIsOpen(true);
  };

  // Fecha o painel e cancela qualquer requisição em andamento.
  const closePanel = () => {
    request.current?.abort();
    request.current = null;
    flipDuration.current = 580;
    setSubmitState("idle");
    setNotice(null);
    panel.current?.querySelector<HTMLFormElement>("form")?.reset();
    previousPosition.current = panel.current?.getBoundingClientRect() ?? null;
    setIsOpen(false);
  };

  // Alterna o chat entre minimizado e restaurado.
  const toggleMinimized = () => {
    flipDuration.current = 380;
    previousPosition.current = panel.current?.getBoundingClientRect() ?? null;
    setMinimized((value) => !value);
  };

  // Encerra a sessão local depois do logout.
  const handleLoggedOut = (revoked: boolean) => {
    closePanel();
    storeToken(null);
    setAccessToken(null);
    setMinimized(false);
    if (!revoked) {
      setView("login");
      setNotice({
        type: "warning",
        message: texts.auth.logoutNotConfirmed,
      });
      setIsOpen(true);
    }
  };

  // Limpa a sessão expirada e pede para entrar de novo.
  const handleSessionExpired = () => {
    storeToken(null);
    setAccessToken(null);
    setMinimized(false);
    setView("login");
    setSubmitState("idle");
    if (isOpen) {
      setNotice({ type: "error", message: texts.auth.sessionExpired });
    } else {
      setExpired(true);
    }
  };

  // Troca entre as abas de login e cadastro.
  const changeView = (nextView: AuthView) => {
    if (isAuthenticated || isSubmitting || nextView === view) return;
    setView(nextView);
    setSubmitState("idle");
    setNotice(null);
    setPrefilledUsername("");
  };

  // Fecha com Esc e mantém o foco do Tab dentro do painel aberto.
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!isOpen) return;

    if (event.key === "Escape") {
      closePanel();
      return;
    }

    if (event.key !== "Tab") return;

    const scope = isAuthenticated ? ".chat" : ".auth-panel-dialog";
    const focusable = Array.from(
      panel.current?.querySelectorAll<HTMLElement>(
        `${scope} button:not([disabled]), ${scope} input:not([disabled]), ${scope} textarea:not([disabled])`,
      ) ?? [],
    ).filter((element) => element.offsetParent !== null);
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  // Guarda o token recebido e abre o chat.
  const acceptLogin = (login: Record<string, unknown>) => {
    if (typeof login.token !== "string" || !login.token.trim()) {
      throw new Error(texts.auth.loginNotConfirmed);
    }

    storeToken(login.token);
    setAccessToken(login.token);
    setMinimized(window.matchMedia("(max-width: 680px)").matches);
    setExpired(false);
    setSubmitState("idle");
    setNotice(null);
    window.setTimeout(() => chatFocusTarget(panel.current)?.focus(), 1100);
  };

  // Envia a credencial do Google à API e conclui o login, com prazo de 15 s.
  const handleGoogleCredential = async (credential: string) => {
    if (request.current || isAuthenticated || !isOpen) return;

    if (!credential || credential.length > MAX_GOOGLE_CREDENTIAL_LENGTH) {
      setNotice({ type: "error", message: texts.auth.google.missingCredential });
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setSubmitState("google");
    setNotice(null);
    let timedOut = false;
    const timeout = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 15000);

    try {
      const login = await sendAuthRequest("login/google", { credential }, controller.signal);
      if (request.current !== controller) return;
      acceptLogin(login);
    } catch (error) {
      if (request.current !== controller) return;
      setSubmitState("idle");
      setNotice({
        type: "error",
        message: timedOut
          ? texts.auth.timeout
          : error instanceof TypeError
            ? texts.auth.offline
            : error instanceof Error ? error.message : texts.auth.google.failedShort,
      });
    } finally {
      window.clearTimeout(timeout);
      if (request.current === controller) request.current = null;
    }
  };

  // Valida e envia o formulário: cria a conta (no cadastro) e faz o login, tratando falhas.
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (request.current || isAuthenticated) return;

    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const fields = new FormData(form);
    let username = String(fields.get("username") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    if (!username || !password) {
      setNotice({ type: "error", message: texts.auth.missingFields });
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setSubmitState(view);
    setNotice(null);
    let accountCreated = false;
    let timedOut = false;
    const timeout = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 15000);

    try {
      if (view === "cadastro") {
        const account = await sendAuthRequest("usuarios", {
          username,
          password,
          email: String(fields.get("email") ?? "").trim(),
        }, controller.signal);
        accountCreated = true;
        if (typeof account.username === "string") username = account.username;
        if (request.current !== controller) return;
        setSubmitState("login");
      }

      const login = await sendAuthRequest("login", { username, password }, controller.signal);
      if (request.current !== controller) return;
      acceptLogin(login);
      form.reset();
    } catch (error) {
      if (request.current !== controller) return;
      const message = timedOut
        ? texts.auth.timeout
        : error instanceof TypeError
          ? texts.auth.offline
          : error instanceof Error ? error.message : texts.auth.requestFailedShort;

      setSubmitState("idle");
      if (accountCreated) {
        setPrefilledUsername(username);
        setView("login");
      }
      setNotice({
        type: "error",
        message: accountCreated
          ? texts.auth.accountCreatedLoginFailed(message)
          : view === "cadastro" && (timedOut || error instanceof TypeError)
            ? texts.auth.maybeCreated(message)
            : message,
      });
    } finally {
      window.clearTimeout(timeout);
      if (request.current === controller) request.current = null;
    }
  };

  return (
    <>
      {/* Fundo escurecido que fecha o painel ao ser clicado. */}
      <div
        className="auth-backdrop"
        data-open={isOpen}
        aria-hidden="true"
        onClick={closePanel}
      />

      {/* Painel de acesso: vira diálogo ao abrir e, autenticado, hospeda o chat. */}
      <section
        className="auth-panel"
        data-open={isOpen}
        data-view={view}
        data-pending={isSubmitting}
        data-auth={isAuthenticated}
        data-minimized={isAuthenticated && !isOpen && minimized}
        data-server={serverOk ? "ok" : "down"}
        role={isOpen ? "dialog" : isAuthenticated ? "complementary" : undefined}
        aria-modal={isOpen ? true : undefined}
        aria-labelledby={isOpen && !isAuthenticated ? "auth-title" : undefined}
        aria-label={isAuthenticated ? (isOpen ? texts.auth.panelLabel : texts.auth.miniPanelLabel) : undefined}
        ref={panel}
        onKeyDown={handleKeyDown}
      >
        {/* Autenticado mostra o chat; caso contrário, a prévia e o diálogo de acesso. */}
        {accessToken !== null ? (
          <Chat
            token={accessToken}
            mode={isOpen ? "full" : "mini"}
            minimized={!isOpen && minimized}
            onClose={closePanel}
            onExpand={openPanel}
            onToggleMinimized={toggleMinimized}
            onLogout={handleLoggedOut}
            onSessionExpired={handleSessionExpired}
          />
        ) : (
          <>
            {/* Prévia do painel fechado, convidando a fazer login. */}
            <div className="auth-panel-preview" aria-hidden={isOpen} inert={isOpen}>
              <span className="auth-panel-label">{texts.auth.preview.label}</span>
              <div className="auth-panel-preview-content">
                <h2>
                  {!serverOk ? texts.auth.preview.serverDown
                    : expired ? texts.auth.preview.expired
                      : texts.auth.preview.serverOk}
                </h2>
              </div>
              {/* Desativado até o /servidor/ responder ok; no celular, fora do ar, o texto avisa a atualização. */}
              <button
                className="auth-panel-open"
                type="button"
                disabled={!serverOk}
                onClick={openPanel}
                ref={openButton}
              >
                <span className="auth-panel-open-label">{texts.auth.preview.open}</span>
                <span className="auth-panel-open-down">{texts.auth.preview.serverDownButton}</span>
              </button>
            </div>

            {/* Diálogo de login e cadastro. */}
            <div className="auth-panel-dialog" aria-hidden={!isOpen} inert={!isOpen}>
              {/* Barra superior com o rótulo e o botão de fechar. */}
              <div className="auth-panel-topline">
                <span>{texts.auth.dialogLabel}</span>
                <button
                  className="auth-panel-close"
                  type="button"
                  aria-label={texts.auth.close}
                  onClick={closePanel}
                  ref={closeButton}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <path d="m6 6 12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>

              {/* Título e descrição da aba atual. */}
              <div className="auth-panel-heading" key={view}>
                <h2 id="auth-title">{view === "login" ? texts.auth.login.title : texts.auth.signup.title}</h2>
                <p className="auth-panel-description">
                  {view === "login" ? texts.auth.login.description : texts.auth.signup.description}
                </p>
              </div>

              {/* Abas para alternar entre login e cadastro. */}
              <div className="auth-panel-tabs" aria-label={texts.auth.tabsLabel}>
                <button
                  type="button"
                  aria-pressed={view === "login"}
                  disabled={isSubmitting}
                  onClick={() => changeView("login")}
                >
                  {texts.auth.login.tab}
                </button>
                <button
                  type="button"
                  aria-pressed={view === "cadastro"}
                  disabled={isSubmitting}
                  onClick={() => changeView("cadastro")}
                >
                  {texts.auth.signup.tab}
                </button>
              </div>

              <GoogleSignIn
                active={isOpen}
                disabled={isSubmitting}
                mode={view}
                onCredential={handleGoogleCredential}
              />

              {/* Formulário com usuário, senha e e-mail (este só no cadastro). */}
              <form className="auth-panel-form" onSubmit={handleSubmit} aria-busy={isSubmitting}>
                {/* Campos do formulário. */}
                <div className="auth-panel-fields" key={view}>
                  {/* Campo do nome de usuário. */}
                  <div className="auth-panel-field">
                    <label htmlFor="auth-username">{texts.auth.fields.username}</label>
                    <input
                      id="auth-username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      maxLength={150}
                      defaultValue={prefilledUsername}
                      placeholder={texts.auth.fields.usernamePlaceholder}
                      disabled={isSubmitting}
                      required
                    />
                  </div>

                  {/* Campo da senha. */}
                  <div className="auth-panel-field">
                    <label htmlFor="auth-password">{texts.auth.fields.password}</label>
                    <input
                      id="auth-password"
                      name="password"
                      type="password"
                      autoComplete={view === "login" ? "current-password" : "new-password"}
                      maxLength={64}
                      placeholder={texts.auth.fields.passwordPlaceholder}
                      disabled={isSubmitting}
                      required
                    />
                  </div>

                  {/* Campo de e-mail opcional, ativo apenas no cadastro. */}
                  <div className="auth-panel-field auth-panel-email" aria-hidden={view !== "cadastro"} inert={view !== "cadastro"}>
                    <label htmlFor="auth-email">{texts.auth.fields.email} <span>{texts.auth.fields.optional}</span></label>
                    <input
                      id="auth-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      maxLength={254}
                      placeholder={texts.auth.fields.emailPlaceholder}
                      disabled={view !== "cadastro" || isSubmitting}
                    />
                  </div>
                </div>

                {/* Botão de envio e mensagens de espera e erro. */}
                <div className="auth-panel-actions">
                  <button className="auth-panel-submit" type="submit" disabled={isSubmitting}>
                    <span className="auth-panel-submit-label" key={`${view}-${submitState}`}>
                      {submitState === "cadastro" ? texts.auth.signup.submitting
                        : submitState === "login" ? texts.auth.login.submitting
                          : view === "login" ? texts.auth.login.submit : texts.auth.signup.submit}
                    </span>
                    {(submitState === "login" || submitState === "cadastro") && (
                      <svg className="auth-panel-spinner" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" strokeDasharray="42 15" strokeLinecap="round" />
                      </svg>
                    )}
                  </button>
                  {/* Área de avisos: espera em andamento e erros. */}
                  <div className="auth-panel-feedback" data-warning={notice?.type === "warning"} ref={feedback}>
                    {isSubmitting && (
                      <p className="auth-panel-wait" role="status">
                        {submitState === "cadastro" ? texts.auth.signup.wait
                          : submitState === "google" ? texts.auth.google.wait
                            : texts.auth.login.wait}
                      </p>
                    )}
                    {notice && (
                      <p className="auth-panel-notice" data-type={notice.type} role="alert">
                        {notice.message}
                      </p>
                    )}
                  </div>
                </div>
              </form>
            </div>
          </>
        )}
      </section>
    </>
  );
}

export default AuthPanel;
