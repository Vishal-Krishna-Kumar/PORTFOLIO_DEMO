import { useEffect, useRef, useState } from "react";
import { Activity, Pause, Play } from "lucide-react";
import { retrievalModes, type RetrievalMode } from "./retrievalModes";
import type { mountRetrievalScene } from "./RetrievalScene";

type Scene = NonNullable<ReturnType<typeof mountRetrievalScene>>;
const modes = Object.keys(retrievalModes) as RetrievalMode[];

function Diagram({ mode }: { mode: RetrievalMode }) {
  return (
    <svg className="instrument-diagram" viewBox="0 0 400 210" fill="none" aria-hidden="true">
      <g stroke="#354758" opacity=".65">
        {[53, 82, 111, 140, 169].map((y) => <path key={y} d={`M16 ${y}H385`} />)}
        {[62, 108, 154, 200, 246, 292, 338].map((x) => <path key={x} d={`M${x} 36V182`} />)}
        <path d="M127 33H276V179H127z M138 43H265V169H138z" />
      </g>
      <path d={retrievalModes[mode].path} stroke="currentColor" strokeWidth="8" opacity=".13" />
      <path d={retrievalModes[mode].path} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M35 94l12 12-12 12-12-12z" fill="#101d2a" stroke="currentColor" />
      {[72, 106, 137].map((y) => <rect key={y} x="362" y={y - 4} width="14" height="8" rx="1" fill="currentColor" />)}
    </svg>
  );
}

export default function RetrievalInstrument() {
  const [mode, setMode] = useState<RetrievalMode>("Sparse");
  const [ready, setReady] = useState(false);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef({ mode, paused, reduced });
  const refresh = useRef<() => void>(() => {});
  const current = retrievalModes[mode];

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(preference.matches);
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    controls.current = { mode, paused, reduced };
    refresh.current();
  }, [mode, paused, reduced]);

  useEffect(() => {
    const display = stage.current;
    const surface = canvas.current;
    if (!display || !surface) return;
    let mounted = true;
    let visible = !("IntersectionObserver" in window);
    let loading = false;
    let scene: Scene | null = null;
    let frame = 0;
    let time = 0;
    let previous = 0;
    let x = 0;
    let y = 0;
    const draw = () => {
      const still = controls.current.reduced || controls.current.paused;
      scene?.draw(time, still ? 0 : x, still ? 0 : y);
    };
    const animate = (now: number) => {
      if (previous) time += Math.min((now - previous) / 1000, 0.05);
      previous = now;
      draw();
      frame = requestAnimationFrame(animate);
    };
    const sync = () => {
      if (!scene) return;
      const inView = visible && !document.hidden;
      const play = inView && !controls.current.paused && !controls.current.reduced;
      scene.setMode(controls.current.mode);
      if (inView) draw();
      if (play && !frame) frame = requestAnimationFrame(animate);
      if (!play) {
        cancelAnimationFrame(frame);
        frame = 0;
        previous = 0;
      }
      setRunning(play);
    };
    refresh.current = sync;
    const resize = () => {
      scene?.resize();
      if (visible && !document.hidden) draw();
    };
    const load = () => {
      if (loading || !visible) return;
      loading = true;
      void import("./RetrievalScene").then(({ mountRetrievalScene }) => {
        if (!mounted) return;
        scene = mountRetrievalScene(surface, controls.current.mode);
        if (!scene) return;
        resize();
        sync();
        setReady(true);
      }).catch(() => setReady(false));
    };
    const observer = "IntersectionObserver" in window ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      load();
      sync();
    }, { threshold: 0.12 }) : null;
    observer?.observe(display);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(display);
    const pointer = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const rect = display.getBoundingClientRect();
      x = (event.clientX - rect.left) / rect.width * 2 - 1;
      y = (event.clientY - rect.top) / rect.height * 2 - 1;
    };
    const reset = () => { x = 0; y = 0; };
    const lost = (event: Event) => {
      event.preventDefault();
      scene?.dispose();
      scene = null;
      cancelAnimationFrame(frame);
      frame = 0;
      setReady(false);
      setRunning(false);
    };
    document.addEventListener("visibilitychange", sync);
    surface.addEventListener("webglcontextlost", lost);
    display.addEventListener("pointermove", pointer);
    display.addEventListener("pointerleave", reset);
    load();
    return () => {
      mounted = false;
      refresh.current = () => {};
      cancelAnimationFrame(frame);
      observer?.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
      surface.removeEventListener("webglcontextlost", lost);
      display.removeEventListener("pointermove", pointer);
      display.removeEventListener("pointerleave", reset);
      scene?.dispose();
    };
  }, []);

  return (
    <section className="instrument" aria-label="Retrieval instrument" style={{ "--signal": current.color } as React.CSSProperties}
      data-renderer={ready ? "webgl" : "diagram"} data-running={running}>
      <div className="instrument-head">
        <span><Activity size={15} aria-hidden="true" /> Retrieval instrument</span>
        <span className="instrument-key"><i /> Simulation</span>
      </div>
      <div className="instrument-stage" ref={stage}>
        <div className="instrument-coordinates" aria-hidden="true"><span>QUERY IN</span><span>RANKED RESULTS</span></div>
        {!ready && <Diagram mode={mode} />}
        <canvas ref={canvas} aria-hidden="true" className="instrument-canvas" data-ready={ready} />
      </div>
      <div className="instrument-console">
        <div className="instrument-controls" role="group" aria-label="Retrieval mode">
          {modes.map((item) => (
            <button key={item} type="button" aria-pressed={mode === item} onClick={() => setMode(item)}>{item}</button>
          ))}
        </div>
        {ready && !reduced && <button className="instrument-pause" type="button" onClick={() => setPaused(!paused)}
          aria-label={paused ? "Play signal animation" : "Pause signal animation"}>
          {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
        </button>}
      </div>
      <p className="instrument-description" aria-live="polite"><strong>{current.method}</strong><span>{current.description}</span></p>
    </section>
  );
}
