import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Moon, Sun, Type, RotateCcw, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { APP, BANNER, NAV } from "@/config/app.config";
import { RESULTS, IS_MOCK } from "@/data/results";
import { DataProblems } from "@/components/demo/ui";
export function Logo() {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
      {/* Two C-shaped eyes, each with its iris filled in on the left. */}
      <path
        d="M17.3 26.14A7.5 7.5 0 1 1 17.3 13.86"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M33.3 26.14A7.5 7.5 0 1 1 33.3 13.86"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="10.2" cy="20" r="3" fill="currentColor" />
      <circle cx="26.2" cy="20" r="3" fill="currentColor" />
    </svg>
  );
}
export function Header() {
  const [dark, setDark] = useState(false);
  const [large, setLarge] = useState(false);
  const explicitTheme = useRef(false);
  const { pathname } = useLocation();
  useEffect(() => {
    let choice: string | null = null;
    let presenter = false;
    try {
      choice = localStorage.getItem("claim-checker-theme");
      presenter = localStorage.getItem("claim-checker-presenter") === "true";
    } catch {
      /* Preferences are optional. */
    }
    explicitTheme.current = choice !== null;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = (next: boolean) => {
      setDark(next);
      document.documentElement.classList.toggle("dark", next);
    };
    apply(choice ? choice === "dark" : media.matches);
    setLarge(presenter);
    document.documentElement.classList.toggle("presenter", presenter);
    const systemChanged = (e: MediaQueryListEvent) => {
      if (!explicitTheme.current) apply(e.matches);
    };
    media.addEventListener("change", systemChanged);
    return () => media.removeEventListener("change", systemChanged);
  }, []);
  function toggleTheme() {
    const next = !dark;
    explicitTheme.current = true;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("claim-checker-theme", next ? "dark" : "light");
    } catch {
      /* Still works for this visit. */
    }
  }
  function toggleLarge() {
    const next = !large;
    setLarge(next);
    document.documentElement.classList.toggle("presenter", next);
    try {
      localStorage.setItem("claim-checker-presenter", String(next));
    } catch {
      /* Still works for this visit. */
    }
  }
  return (
    <header className="app-header">
      <div className="header-top content-width">
        <Link to="/" className="brand" aria-label="Claim Checker home">
          <Logo />
          <span>{APP.name}</span>
        </Link>
        <div className="header-tools">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            aria-pressed={dark}
            title={dark ? "Switch to light theme" : "Switch to dark theme"}
          >
            {dark ? <Moon /> : <Sun />}
            <span>{dark ? "Dark theme" : "Light theme"}</span>
          </Button>
          <span className="tool-divider" />
          <Button variant="ghost" size="sm" onClick={toggleLarge} aria-pressed={large}>
            <Type />
            <span>Large text: {large ? "on" : "off"}</span>
          </Button>
        </div>
      </div>
      <nav className="main-nav content-width" aria-label="Main navigation">
        {NAV.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            aria-current={pathname === item.path ? "page" : undefined}
            className={pathname === item.path ? "nav-active" : ""}
          >
            {item.label}
          </Link>
        ))}
        <span className="nav-note">
          <span className="small-ring" />
          HACKATHON PROTOTYPE
        </span>
      </nav>
    </header>
  );
}
export function Banners() {
  return (
    <div className="banners">
      <div className="synthetic-banner">
        <div className="content-width banner-inner">
          <FlaskConical size={15} aria-hidden="true" />
          <p>{BANNER.synthetic}</p>
        </div>
      </div>
      {IS_MOCK && (
        <div className="mock-banner">
          <div className="content-width banner-inner">
            <span className="mock-dot" aria-hidden="true" />
            <p>{BANNER.mock}</p>
          </div>
        </div>
      )}
    </div>
  );
}
export function Footer() {
  return (
    <footer className="app-footer content-width">
      <div>
        <span className="footer-brand">{APP.name}</span>
        <p>prototype built for a hackathon · synthetic data only</p>
      </div>
      <p className="mono">
        {RESULTS ? (
          <>
            data: schema {RESULTS.schema_version} · seed {RESULTS.run_metadata.seed}
            <br />
            build {RESULTS.run_metadata.commit_hash}
            {IS_MOCK ? " · MOCK" : ""}
          </>
        ) : (
          "data: unavailable · Cannot verify"
        )}
      </p>
    </footer>
  );
}
interface BoundaryState {
  failed: boolean;
}
class PageErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  override state: BoundaryState = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    if (this.state.failed)
      return (
        <div role="alert" className="data-problems">
          <h1>This page could not be shown</h1>
          <p>Cannot verify. Try again or choose another page.</p>
          <Button variant="outline" onClick={() => this.setState({ failed: false })}>
            <RotateCcw />
            Try again
          </Button>
        </div>
      );
    return this.props.children;
  }
}
export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <>
      <a href="#content" className="skip-link">
        Skip to content
      </a>
      <Header />
      <Banners />
      <main id="content" tabIndex={-1} className="content-width main-content">
        <DataProblems />
        <PageErrorBoundary key={pathname}>{children}</PageErrorBoundary>
      </main>
      <Footer />
    </>
  );
}
