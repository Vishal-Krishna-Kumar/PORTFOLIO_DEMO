import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, CircleHelp, Github, X } from "lucide-react";
import { projectsData } from "../data/info";
import RetrievalInstrument from "./RetrievalInstrument";
import ProjectScene from "./ProjectScene";
import { EMAIL, GITHUB_URL, RESUME_URL } from "./Shell";
import "./proof-front.css";
import "./observatory.css";

const lensCode = `${GITHUB_URL}/retrieval-lens`;
const dashboard = "https://vishal-krishna-kumar.github.io/retrieval-lens/";
const benchmarks = {
  SciFact: { baseline: 0.648, tuned: 0.715, run: "46310809415", scope: "919 training pairs · 300 test queries" },
  FiQA: { baseline: 0.369, tuned: 0.320, run: "46310819173", scope: "4,000 training pairs · 648 test queries" },
};
type Dataset = keyof typeof benchmarks;

const aero = projectsData.find(({ id }) => id === "research-008")!;
const chunk = projectsData.find(({ id }) => id === "oss-chunkaudit")!;
const projects = [
  {
    id: "lens", title: "Retrieval Lens", field: "Information retrieval", color: "mint",
    description: "A query explorer and benchmark for sparse, dense, hybrid, and reranked search.",
    built: "A typed Python benchmark, FastAPI service, and dashboard for inspecting per-query results, failure patterns, and retrieval cost.",
    measured: "Compared retrieval quality on four BEIR datasets. MiniLM fine-tuning raised SciFact nDCG@10 from 0.648 to 0.715 and lowered FiQA from 0.369 to 0.320 in a separate run.",
    links: [{ name: "Source code", url: lensCode }, { name: "Live benchmark", url: dashboard }],
  },
  {
    id: "aero", title: "AeroForge-TRIAD", field: "Computational research", color: "blue",
    description: "An ongoing study of how well neural surrogates estimate aerodynamic gradients.",
    built: "A CFD pipeline on the SU2 solver and ensembles of Fourier Neural Operators and MLPs to study gradient accuracy during optimization.",
    measured: "Checked SU2 adjoint gradients against finite differences, with agreement within 0.12%. The research is ongoing and unpublished.",
    links: [
      { name: "Source code", url: aero.links!.find(({ url }) => url.startsWith(GITHUB_URL))!.url },
      { name: "Study notes", url: "#/blog/aeroforge-certified-gradients" },
    ],
  },
  {
    id: "chunk", title: "chunkaudit", field: "RAG evaluation", color: "apricot",
    description: "An open-source tool for measuring how chunk boundaries affect answer retrieval.",
    built: "An offline Python audit with four chunking strategies and exact character spans for checking whether a retrieved chunk contains the whole answer.",
    measured: "Audited 10,570 SQuAD questions. Fixed 200-word chunks split 14.1% of answers. Adding 50 words of overlap reduced the split rate to 1.1%.",
    links: [
      { name: "Source code", url: chunk.links!.find(({ url }) => url.startsWith(GITHUB_URL))!.url },
      { name: "Read the findings", url: "#/blog/chunking-cuts-the-answer" },
    ],
  },
] as const;
type Study = (typeof projects)[number];

export function PortfolioFront() {
  const hero = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = hero.current;
    if (!element) return;
    const motion = matchMedia("(prefers-reduced-motion: no-preference) and (pointer: fine)");
    const move = (event: PointerEvent) => {
      if (!motion.matches || event.pointerType === "touch") return;
      const rect = element.getBoundingClientRect();
      element.style.setProperty("--pan-x", `${((event.clientX - rect.left) / rect.width - 0.5) * 14}px`);
      element.style.setProperty("--pan-y", `${((event.clientY - rect.top) / rect.height - 0.5) * 8}px`);
    };
    const center = () => {
      element.style.removeProperty("--pan-x");
      element.style.removeProperty("--pan-y");
    };
    element.addEventListener("pointermove", move, { passive: true });
    element.addEventListener("pointerleave", center);
    motion.addEventListener("change", center);
    return () => {
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", center);
      motion.removeEventListener("change", center);
    };
  }, []);
  return (
    <section ref={hero} id="home" className="proof-front" aria-labelledby="portfolio-title">
      <div className="observatory-window" aria-hidden="true">
        <picture className="observatory-landscape">
          <source media="(max-width: 680px)" srcSet="/proof/observatory-small.webp" />
          <img src="/proof/observatory.webp" width="1672" height="941" alt="" fetchPriority="high" />
        </picture>
      </div>
      <div className="proof-wrap proof-hero">
        <div className="proof-copy">
          <p className="proof-eyebrow"><i /> Seattle, WA <span>·</span> Available July 2027</p>
          <h1 id="portfolio-title"><span className="name-line"><b>Vishal Krishna</b></span>{" "}
            <span className="name-line"><b>Kumar<i>.</i></b></span></h1>
          <p className="proof-role">Software Engineer · Applied AI &amp; ML</p>
          <p className="proof-intro">I build search systems and tools to find out where they work, where they fail, and why.</p>
          <div className="proof-actions">
            <a className="proof-primary" href="#selected-work">Explore my work <ArrowDown size={15} /></a>
            <a className="proof-secondary" href="#summary">Recruiter summary <ArrowUpRight size={15} /></a>
          </div>
          <div className="proof-meta">
            <a href={RESUME_URL} target="_blank" rel="noreferrer">Résumé PDF <ArrowUpRight size={13} /></a>
            <a href={`mailto:${EMAIL}`}>Email me <ArrowUpRight size={13} /></a>
          </div>
        </div>
        <RetrievalInstrument />
      </div>
    </section>
  );
}

function Thumbnail({ study }: { study: Study }) {
  const ref = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!ref.current || !("IntersectionObserver" in window)) return;
    let visible = false;
    const sync = () => setRunning(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: 0.2 });
    observer.observe(ref.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return (
    <div className="studio-thumbnail" data-art={study.id} data-running={running} aria-hidden="true" ref={ref}>
      <svg viewBox="0 0 360 160" fill="none">
        {study.id === "lens" && <>
          <g className="thumb-base" strokeWidth="1">
            <path d="M39 80 H89 L133 34 H238 L300 51 H322 M39 80 H322 M89 80 L133 126 H238 L300 108 H322" />
            <path d="M39 80l11-11 11 11-11 11z M160 20H214V140H160z M174 29H228V131H174z" opacity=".55" />
          </g>
          <path className="thumb-flow" d="M39 80 H89 L133 34 H238 L300 51 H322 M39 80 H322 M89 80 L133 126 H238 L300 108 H322" />
          {[51, 80, 108].map((y) => <rect key={y} x="320" y={y - 3} width="13" height="6" rx="1" fill="currentColor" />)}
        </>}
        {study.id === "aero" && <>
          <g className="thumb-base" opacity=".65">
            {[22, 38, 54, 70, 86, 102, 118, 134].map((y) => <path key={y} d={`M12 ${y} C95 ${y} 95 ${y - 17} 166 ${y - 7} S255 ${y + 23} 347 ${y + 8}`} />)}
          </g>
          {[38, 70, 102, 134].map((y) => <path className="thumb-flow" key={y} d={`M12 ${y} C95 ${y} 95 ${y - 17} 166 ${y - 7} S255 ${y + 23} 347 ${y + 8}`} />)}
          <path d="M99 84 C134 51 194 59 269 92 C214 81 167 87 113 89 Q96 89 99 84Z" fill="#141c2c" stroke="currentColor" strokeWidth="1.5" />
        </>}
        {study.id === "chunk" && <>
          <g className="thumb-base">
            <path d="M34 44H326 M34 81H326 M34 118H326" opacity=".5"/>
            {[39, 100, 161, 222, 283].map((x) => <rect key={x} x={x} y="36" width="39" height="15" rx="2" />)}
            {[39, 100, 161, 222, 283].map((x) => <rect key={x} x={x + 11} y="111" width="28" height="14" rx="2" />)}
          </g>
          <rect className="thumb-scan" x="36" y="69" width="82" height="24" rx="3" fill="currentColor" fillOpacity=".2" stroke="currentColor"/>
          <path d="M34 82H326" className="thumb-flow" />
        </>}
      </svg>
    </div>
  );
}

function StudyDetail({ project, onClose }: { project: Study; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { element?.close(); document.body.style.overflow = overflow; };
  }, []);
  const dismiss = () => {
    dialog.current?.close();
    onClose();
  };
  return (
    <dialog className="studio-dialog" ref={dialog} aria-labelledby="studio-detail-title" data-lenis-prevent
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}>
      <div className="scene-close-bar">
        <button type="button" autoFocus aria-label="Close project" onClick={dismiss}>Close <X size={18} /></button>
      </div>
      <ProjectScene id={{ lens: "lens", aero: "research-008", chunk: "oss-chunkaudit" }[project.id]}>
        <p className="proof-eyebrow">{project.field}</p>
        <h2 id="studio-detail-title">{project.title}</h2>
      </ProjectScene>
      <div className="studio-dialog-body">
        <div className="studio-detail-links">
          {project.links.map(({ name, url }) => (
            <a className="proof-secondary" href={url} key={url} onClick={url.startsWith("#") ? dismiss : undefined}>
              {name} <ArrowUpRight size={14} />
            </a>
          ))}
        </div>
        <h3>What I built</h3>
        <p>{project.built}</p>
        <h3>What I measured</h3>
        <p>{project.measured}</p>
      </div>
    </dialog>
  );
}

function MetricHelp() {
  const [open, setOpen] = useState(false);
  return (
    <span className="studio-help" onPointerEnter={(event) => { if (event.pointerType === "mouse") setOpen(true); }}
      onPointerLeave={(event) => { if (event.pointerType === "mouse") setOpen(false); }}>
      <button type="button" aria-label="What is nDCG at 10?" aria-describedby="ndcg-tooltip"
        onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) setOpen(true); }}
        onBlur={() => setOpen(false)} onClick={() => setOpen(true)}
        onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}>
        <CircleHelp size={17} />
      </button>
      <span id="ndcg-tooltip" role="tooltip" hidden={!open}>
        Normalized discounted cumulative gain measures how well the top 10 results are ranked. It gives more weight to relevant results near the top. Higher is better.
      </span>
    </span>
  );
}

function Benchmark() {
  const [dataset, setDataset] = useState<Dataset>("SciFact");
  const { baseline, tuned, run, scope } = benchmarks[dataset];
  const delta = tuned - baseline;
  const signedDelta = `${delta > 0 ? "+" : "−"}${Math.abs(delta).toFixed(3)}`;
  return (
    <section id="retrieval-benchmark" className="studio-benchmark proof-wrap" aria-labelledby="benchmark-title">
      <div className="studio-benchmark-copy">
        <p className="proof-eyebrow"><i /> Measured results</p>
        <h2 id="benchmark-title">When fine-tuning helps.</h2>
        <p>MiniLM improved on SciFact and declined on FiQA. Each dataset used its own fine-tuning run and held-out test set.</p>
        <a className="studio-text-link" href={dashboard}>Open the live benchmark <ArrowUpRight size={16} /></a>
      </div>
      <div className="studio-chart">
        <div className="studio-chart-head">
          <div className="studio-datasets" role="group" aria-label="Benchmark dataset">
            {(Object.keys(benchmarks) as Dataset[]).map((item) => (
              <button key={item} type="button" aria-pressed={dataset === item} onClick={() => setDataset(item)}>{item}</button>
            ))}
          </div>
          <span className="studio-metric">nDCG@10 <MetricHelp /></span>
        </div>
        <div className="studio-chart-results" aria-live="polite" aria-atomic="true">
          <p className="studio-chart-caption">{dataset} <span>{scope}</span></p>
          <dl>
            {[{ name: "Baseline", value: baseline }, { name: "Fine-tuned", value: tuned }].map(({ name, value }) => (
              <div key={name} className="studio-chart-row">
                <dt>{name}</dt>
                <dd>
                  <span className="studio-bar" aria-hidden="true"><i style={{ width: `${value * 100}%` }} /></span>
                  <strong>{value.toFixed(3)}</strong>
                </dd>
              </div>
            ))}
          </dl>
          <div className="studio-chart-footer">
            <span data-gain={delta > 0}><strong>{signedDelta}</strong> nDCG@10</span>
            <a href={`${lensCode}/actions/runs/${run}`}>Experiment run <ArrowUpRight size={13} /></a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SelectedProof() {
  const [selected, setSelected] = useState<Study | null>(null);
  const [current, setCurrent] = useState(0);
  const gallery = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!gallery.current) return;
    const cards = Array.from(gallery.current.querySelectorAll("article"));
    let pending = 0;
    const update = () => {
      pending = 0;
      const middle = window.innerHeight / 2;
      const distances = cards.map(card => {
        const rect = card.getBoundingClientRect();
        return Math.abs(rect.top + rect.height / 2 - middle);
      });
      setCurrent(distances.indexOf(Math.min(...distances)));
    };
    const schedule = () => { if (!pending) pending = requestAnimationFrame(update); };
    const observer = new IntersectionObserver(([entry]) => {
      window.removeEventListener("scroll", schedule);
      if (entry.isIntersecting) {
        window.addEventListener("scroll", schedule, { passive: true });
        schedule();
      }
    });
    observer.observe(gallery.current);
    window.addEventListener("resize", schedule);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule);
      cancelAnimationFrame(pending);
    };
  }, []);
  return (
    <div className="proof-selected">
      <section id="selected-work" className="proof-wrap studio-work" aria-labelledby="selected-title">
        <div className="proof-selected-head">
          <h2 id="selected-title">Selected work</h2>
          <a className="studio-text-link" href="#projects">All projects <ArrowDown size={15} /></a>
        </div>
        <div className="scene-gallery" ref={gallery}>
          <button type="button" className="gallery-window" aria-label={`Explore ${projects[current].title}`} onClick={() => setSelected(projects[current])}>
            {projects.map((study, index) => <img key={study.id} src={`/proof/scene-${study.id}.webp`} alt="" loading="lazy" data-current={index === current} />)}
            <span>{projects[current].title} <ArrowUpRight size={24} /></span>
          </button>
          <div className="proof-projects">
          {projects.map((study) => (
            <article className="proof-card" data-color={study.color} key={study.id}>
              <Thumbnail study={study} />
              <div className="proof-card__text">
                <p className="proof-eyebrow">{study.field}</p>
                <h3>{study.title}</h3>
                <p>{study.description}</p>
                <div className="studio-card-links">
                  <button type="button" onClick={() => setSelected(study)} aria-label={`Open project: ${study.title}`}>View project <ArrowRight size={15} /></button>
                  <a href={study.links[0].url} aria-label={`${study.title} source code`}><Github size={18} /></a>
                </div>
              </div>
            </article>
          ))}
          </div>
        </div>
      </section>
      <Benchmark />
      {selected && <StudyDetail project={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
