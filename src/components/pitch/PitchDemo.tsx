import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shell/AppShell";
import { RESULTS, IS_MOCK } from "@/data/results";
import { PitchScene } from "./PitchScene";
import {
  PITCH_DURATION,
  PITCH_SCENES,
  PITCH_STARTS,
  formatPitchTime,
  pitchSceneAt,
} from "@/lib/pitch";

interface PitchDemoProps {
  open: boolean;
  startScene?: number;
  onClose: () => void;
}

export function PitchDemo({ open, startScene = 0, onClose }: PitchDemoProps) {
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const current = pitchSceneAt(elapsed);
  const finished = elapsed >= PITCH_DURATION;

  useEffect(() => {
    if (!open) return;
    const safeScene = Math.max(0, Math.min(PITCH_SCENES.length - 1, startScene));
    setElapsed(PITCH_STARTS[safeScene] ?? 0);
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open, startScene]);

  useEffect(() => {
    if (!open || !playing) return;
    const timer = window.setInterval(() => {
      setElapsed((value) => {
        const next = Math.min(PITCH_DURATION, value + 0.1);
        if (next >= PITCH_DURATION) setPlaying(false);
        return next;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [open, playing]);

  useEffect(() => {
    const changed = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", changed);
    return () => document.removeEventListener("fullscreenchange", changed);
  }, []);

  function goToScene(index: number) {
    const safe = Math.max(0, Math.min(PITCH_SCENES.length - 1, index));
    setElapsed(PITCH_STARTS[safe] ?? 0);
  }

  function togglePlayback() {
    if (finished) {
      setElapsed(0);
      setPlaying(true);
      return;
    }
    setPlaying((value) => !value);
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await overlayRef.current?.requestFullscreen();
    } catch {
      setFullscreen(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.target instanceof HTMLInputElement) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToScene(current.index + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToScene(current.index - 1);
      } else if (event.key === " ") {
        event.preventDefault();
        togglePlayback();
      } else if (event.key.toLowerCase() === "f") {
        event.preventDefault();
        void toggleFullscreen();
      } else if (event.key === "Home") {
        event.preventDefault();
        goToScene(0);
      } else if (event.key === "End") {
        event.preventDefault();
        setElapsed(PITCH_DURATION);
        setPlaying(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      className={`pitch-overlay ${playing ? "pitch-playing" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Claim Checker 90-second interactive pitch"
    >
      <header className="pitch-topbar">
        <div className="pitch-brand">
          <Logo />
          <span>Claim Checker</span>
          <span className="pitch-mode-label">INTERACTIVE PITCH</span>
        </div>
        <div className="pitch-top-actions">
          <span className="pitch-data-label">{IS_MOCK ? "SYNTHETIC · MOCK" : "SYNTHETIC · SIMULATED"}</span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => void toggleFullscreen()}
            aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            title="Fullscreen (F)"
          >
            {fullscreen ? <Minimize2 /> : <Maximize2 />}
          </Button>
          <Button
            ref={closeRef}
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close pitch"
            title="Close (Escape)"
          >
            <X />
          </Button>
        </div>
      </header>

      <nav className="pitch-chapters" aria-label="Pitch chapters">
        {PITCH_SCENES.map((scene, index) => {
          const progress =
            index < current.index ? 100 : index === current.index ? current.progress * 100 : 0;
          return (
            <button
              key={scene.id}
              className={index === current.index ? "pitch-chapter-active" : ""}
              onClick={() => goToScene(index)}
              aria-current={index === current.index ? "step" : undefined}
              aria-label={`Chapter ${index + 1}: ${scene.label}`}
            >
              <span className="pitch-chapter-track" aria-hidden="true">
                <span style={{ width: `${progress}%` }} />
              </span>
              <span className="pitch-chapter-label">{scene.label}</span>
            </button>
          );
        })}
      </nav>

      <main className="pitch-stage">
        <div className="pitch-scene" key={current.scene.id} aria-live="polite">
          <PitchScene id={current.scene.id} />
        </div>
        {current.scene.id === "closing" && (
          <div className="pitch-closing-actions">
            <Button asChild size="lg">
              <Link to="/scenarios" onClick={onClose}>
                Explore all {RESULTS?.runs.length ?? 0} scenarios
                <ArrowRight />
              </Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                goToScene(0);
                setPlaying(true);
              }}
            >
              <RotateCcw />
              Replay pitch
            </Button>
          </div>
        )}
      </main>

      <footer className="pitch-controls">
        <div className="pitch-control-row">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => goToScene(current.index - 1)}
            disabled={current.index === 0}
            aria-label="Previous chapter"
          >
            <ArrowLeft />
          </Button>
          <Button
            size="icon"
            className="pitch-play-button"
            onClick={togglePlayback}
            aria-label={finished ? "Replay pitch" : playing ? "Pause pitch" : "Play pitch"}
          >
            {finished ? <RotateCcw /> : playing ? <Pause /> : <Play />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => goToScene(current.index + 1)}
            disabled={current.index === PITCH_SCENES.length - 1}
            aria-label="Next chapter"
          >
            <ArrowRight />
          </Button>
          <span className="pitch-time">
            {formatPitchTime(elapsed)} <span>/ {formatPitchTime(PITCH_DURATION)}</span>
          </span>
          <input
            className="pitch-seek"
            type="range"
            min="0"
            max={PITCH_DURATION}
            step="0.1"
            value={elapsed}
            onChange={(event) => setElapsed(Number(event.target.value))}
            aria-label="Pitch position in seconds"
            style={
              { "--pitch-seek-progress": `${(elapsed / PITCH_DURATION) * 100}%` } as CSSProperties
            }
          />
          <span className="pitch-key-hint">SPACE · ARROWS · F</span>
        </div>
        <p>
          {IS_MOCK
            ? "Planned expectations, not measured results"
            : "Checker results on simulated runs"}{" "}
          · Every person, host and record is fictional
        </p>
      </footer>
    </div>
  );
}
