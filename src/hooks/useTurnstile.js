import { useEffect, useRef, useState } from "react";

// Turnstile's own list of supported widget-UI languages -- anything else
// (including a code this site supports but Turnstile doesn't recognize)
// falls back to "auto" rather than being passed through verbatim, since
// an unrecognized code isn't guaranteed to gracefully degrade the same
// way across Cloudflare's rollouts.
const TURNSTILE_LANGUAGES = new Set(["ar", "en"]);

// Explicit-render Turnstile widget, scoped to this form. index.html loads
// the script with ?render=explicit (no auto-rendered .cf-turnstile div),
// so this polls for window.turnstile instead of assuming it's ready --
// the script tag is `async defer`, and this component can easily mount
// before it finishes loading. Returns the live token plus a reset()
// callable so handleSubmit can force a fresh token after every attempt
// (a Turnstile token is single-use and ~5 min lived).
//
// Re-renders (remove + render) whenever `language` changes so switching
// the site's language mid-visit updates the widget's own UI text too --
// that invalidates any token the visitor had already solved, same as a
// normal reset, which is an acceptable trade-off for how rarely someone
// switches language while mid-form.
export default function useTurnstile(siteKey, language) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const [token, setToken] = useState("");

  useEffect(() => {
    if (!siteKey) return undefined;

    let cancelled = false;
    let pollId;

    const render = () => {
      if (cancelled || !containerRef.current || !window.turnstile) return;
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        // Flexible so the widget stretches to the same full width as
        // every other input in this form instead of Turnstile's default
        // fixed 300px box, which looked cramped/out of place here.
        size: "flexible",
        // Dark mode is force-disabled site-wide right now (see App.jsx's
        // isDark comment) -- "light" matches that, not "auto", so the
        // widget can't end up dark on a page that's always light (which
        // "auto" would do for a visitor whose OS is in dark mode).
        // Revisit once the dark-mode toggle is restored.
        theme: "light",
        language: TURNSTILE_LANGUAGES.has(language) ? language : "auto",
        callback: (t) => setToken(t),
        "expired-callback": () => setToken(""),
        "error-callback": () => setToken(""),
      });
    };

    if (window.turnstile) {
      render();
    } else {
      pollId = window.setInterval(() => {
        if (window.turnstile) {
          window.clearInterval(pollId);
          render();
        }
      }, 200);
    }

    return () => {
      cancelled = true;
      if (pollId) window.clearInterval(pollId);
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
      }
    };
  }, [siteKey, language]);

  const reset = () => {
    setToken("");
    if (widgetIdRef.current && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
    }
  };

  return { containerRef, token, reset };
}
