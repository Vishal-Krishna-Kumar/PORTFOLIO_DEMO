import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import "./project-scenes.css";

const scenes: Record<string, [string, string]> = {
  lens: ["/proof/scene-lens.webp", "lens"],
  "research-008": ["/proof/scene-aero.webp", "flow"],
  "oss-chunkaudit": ["/proof/scene-chunk.webp", "pages"],
  "oss-ragbench": ["/ragbench-scifact.png", "trace"],
  "gai-001": ["/cover-gai-001.webp", "lens"],
  "medical-ai-002": ["/cover-medical-ai-002.webp", "trace"],
  "deepfake-003": ["/cover-deepfake-003.webp", "trace"],
  "rl-004": ["/cover-rl-004.webp", "pages"],
  "nlp-005": ["/cover-nlp-005.webp", "pages"],
  "web-3d-006": ["/3dGamingSite-1.webp", "flow"],
  "desktop-007": ["/Game-1.png", "lens"],
};

export default function ProjectScene({ id, children }: { id: string; children: ReactNode }) {
  const [image, effect] = scenes[id] ?? ["/proof/observatory.webp", "trace"];
  const frame = useRef<HTMLElement>(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const element = frame.current;
    if (!element || !("IntersectionObserver" in window)) return;
    let visible = false;
    const sync = () => setActive(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, []);
  return (
    <header ref={frame} className="project-scene" data-project={id} data-effect={effect} data-active={active}>
      <div className="project-scenery" aria-hidden="true">
        <img src={image} alt="" />
        <div className="scene-light" />
      </div>
      <div className="scene-title">{children}</div>
    </header>
  );
}
