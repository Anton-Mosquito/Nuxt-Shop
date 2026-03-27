/**
 * 🎓 DAY 6: onPrehydrate + useHydration
 *
 * onPrehydrate — вставляє inline-script у HTML *до* того, як Vue
 * починає гідрацію. Тому браузер читає cookie і встановлює клас
 * на <html> ще до першого рендеру. Без цього буде "flash of wrong theme".
 *
 * useHydration — передає довільні дані між сервером і клієнтом через
 * Nuxt payload (без окремого API-ендпоінта).
 */

/** "light" | "dark" | "system" */
export type ColorMode = "light" | "dark" | "system";

const COOKIE_NAME = "color-mode";
const HTML_ATTR = "data-theme";
const DARK_CLASS = "dark";

// ─────────────────────────────────────────────────────────
// 1) onPrehydrate — runs as inline <script> before hydration
// ─────────────────────────────────────────────────────────
export const useThemePrehydrate = () => {
  // 🎓 onPrehydrate() is SSR-only: it serialises the callback
  // as a tiny inline script that runs in the browser
  // BEFORE Vue's client hydration starts.
  onPrehydrate(() => {
    // ⚠️  This callback runs as plain JS in the browser (no Vue/Nuxt context).
    // Read the cookie exactly as the server set it.
    const cookie = document.cookie
      .split("; ")
      .find((c) => c.startsWith(`${COOKIE_NAME}=`))
      ?.split("=")[1] as ColorMode | undefined;

    const prefersDark =
      cookie === "dark" ||
      ((!cookie || cookie === "system") &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);

    // Apply before paint — zero flash.
    document.documentElement.classList.toggle(DARK_CLASS, prefersDark);
    document.documentElement.setAttribute(
      HTML_ATTR,
      prefersDark ? "dark" : "light",
    );
  });
};

// ─────────────────────────────────────────────────────────
// 2) useHydration — share server-side data with client
//    (avoids an extra round-trip fetch)
// ─────────────────────────────────────────────────────────

/**
 * 🎓 useHydration(key, get, set)
 *   - `get()` is called on the SERVER to build the payload value
 *   - `set(val)` is called on the CLIENT to restore it from payload
 */
export const useThemeMode = () => {
  // Current mode ref — shared after hydration.
  const mode = useState<ColorMode>(`${COOKIE_NAME}-mode`, () => "system");

  // 🎓 useHydration(key, get, set) — 3 arguments:
  //   get()       → called on the SERVER  → return value goes into the SSR payload
  //   set(value)  → called on the CLIENT  → restore from payload, no extra fetch
  useHydration(
    `${COOKIE_NAME}-mode`,
    // ── 2) get — runs on the SERVER ──────────────────────────────
    () => {
      const headers = useRequestHeaders(["cookie"]);
      const rawCookie = headers.cookie ?? "";
      const match = rawCookie
        .split("; ")
        .find((c) => c.startsWith(`${COOKIE_NAME}=`));
      return (match?.split("=")[1] ?? "system") as ColorMode;
    },
    // ── 3) set — runs on the CLIENT (restores payload value) ─────
    (serverValue: ColorMode) => {
      mode.value = serverValue;
    },
  );

  // ── Reactive cookie (Nuxt) — persists changes ──────────────────
  const cookie = useCookie<ColorMode>(COOKIE_NAME, {
    default: () => "system",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });

  const isDark = computed(() => {
    if (mode.value === "dark") return true;
    if (mode.value === "light") return false;
    // "system" — on client only, check matchMedia
    if (import.meta.client) {
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return false;
  });

  const setMode = (newMode: ColorMode) => {
    mode.value = newMode;
    cookie.value = newMode;

    if (import.meta.client) {
      document.documentElement.classList.toggle(DARK_CLASS, isDark.value);
      document.documentElement.setAttribute(
        HTML_ATTR,
        isDark.value ? "dark" : "light",
      );
    }
  };

  const toggle = () => setMode(isDark.value ? "light" : "dark");

  return { mode, isDark, setMode, toggle };
};
