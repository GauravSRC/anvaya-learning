"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Moon, Sun, Menu, X, Languages, ArrowUpRight } from "lucide-react";
import { tr, type Lang, type Copy } from "../content/equilibrium/map";

const Context = createContext<Lang>("en");
export function useCopy() {
  const l = useContext(Context);
  return (s: Copy) => tr(s, l);
}
export function Brand() {
  return (
    <Link href="/" className="brand">
      <svg width="40" height="40" viewBox="0 0 48 48" aria-hidden="true">
        <path
          d="M7 39 23 9 40 39M15 26h17"
          fill="none"
          stroke="var(--teal)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="38" cy="10" r="5" fill="#e99a37" />
        <circle cx="8" cy="38" r="6" fill="var(--teal)" />
      </svg>
      Anvaya
    </Link>
  );
}
const nav = [
  ["/", "Overview|परिचय"],
  ["/learn", "Diagnostic|जाँच"],
  ["/instructor/demo", "Classroom|कक्षा"],
  ["/evidence", "Evaluation|मूल्यांकन"],
] as const;
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname(),
    [lang, setLang] = useState<Lang>("en"),
    [dark, setDark] = useState(false),
    [menu, toggle] = useState(false);
  const t = (s: Copy) => tr(s, lang);
  useEffect(() => {
    try {
      const hi = localStorage.getItem("anvaya.lang") === "hi",
        night = localStorage.getItem("anvaya.theme") === "dark";
      document.documentElement.lang = hi ? "hi" : "en";
      document.documentElement.classList.toggle("dark", night);
      queueMicrotask(() => {
        setLang(hi ? "hi" : "en");
        setDark(night);
      });
    } catch {}
  }, []);
  function theme() {
    function change() {
      setDark(!dark);
      document.documentElement.classList.toggle("dark", !dark);
      try {
        localStorage.setItem("anvaya.theme", dark ? "light" : "dark");
      } catch {}
    }
    if (
      document.startViewTransition &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      document.startViewTransition(change);
    else change();
  }
  function language() {
    const next = lang === "en" ? "hi" : "en";
    setLang(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem("anvaya.lang", next);
    } catch {}
  }
  return (
    <Context.Provider value={lang}>
      <a className="skip" href="#main">
        {t("Skip to content|सीधे सामग्री पर जाएँ")}
      </a>
      <header
        onKeyDown={(e) => {
          if (e.key === "Escape" && menu) {
            toggle(false);
            document.getElementById("nav-toggle")?.focus();
          }
        }}
      >
        <div className="wrap bar">
          <Brand />
          <nav
            id="navigation"
            aria-label={t("Main|मुख्य")}
            className={menu ? "open" : ""}
          >
            {nav.map(([url, name]) => (
              <Link
                href={url}
                key={url}
                onClick={() => toggle(false)}
                aria-current={path === url ? "page" : undefined}
              >
                {t(name)}
              </Link>
            ))}
          </nav>
          <div className="row tools">
            <button
              onClick={language}
              className="plain"
              lang={lang === "en" ? "hi" : "en"}
            >
              <Languages size={17} />
              {lang === "en" ? "हिन्दी" : "English"}
            </button>
            <button
              className="square"
              onClick={theme}
              aria-label={t("Change theme|थीम बदलें")}
              aria-pressed={dark}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              className="square mobile"
              id="nav-toggle"
              aria-controls="navigation"
              aria-label={t("Menu|मेन्यू")}
              aria-expanded={menu}
              onClick={() => {
                toggle(!menu);
                if (!menu)
                  requestAnimationFrame(() =>
                    document.querySelector<HTMLElement>("nav a")?.focus(),
                  );
              }}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap" id="main">
        {children}
      </main>
      <footer>
        <div className="wrap row">
          <span>© Anvaya · 2026</span>
          <Link href="/sources">{t("Science & sources|विज्ञान और स्रोत")}</Link>
          <Link href="/privacy">{t("Privacy & data|निजता और डेटा")}</Link>
          <a
            className="row"
            href="https://github.com/GauravSRC/anvaya-learning"
          >
            GitHub <ArrowUpRight size={14} />
          </a>
        </div>
      </footer>
    </Context.Provider>
  );
}
