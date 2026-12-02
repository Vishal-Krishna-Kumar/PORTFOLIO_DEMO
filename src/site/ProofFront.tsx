import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Github, Play, Pause, Mail } from "lucide-react";
import "./proof-front.css";

const repo = "https://github.com/Vishal-Krishna-Kumar";
const dashboard = "https://vishal-krishna-kumar.github.io/retrieval-lens/";

function SignalPaths() {
  const [open, setOpen] = useState(false);
  return (
    <details className="proof-signal" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>See the retrieval paths <span>SPLINE STUDY</span></summary>
      {open && <figure>
        <img src="/proof/spline-signal-paths.webp" width="291" height="228" alt="Three color-coded rails for sparse retrieval, dense retrieval and reranking on a 3D instrument panel." decoding="async"/>
        <figcaption>Concept illustration made in Spline. The benchmark above shows measured results.</figcaption>
      </figure>}
    </details>
  );
}

function BenchmarkVideo() {
  const panel = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [hasFrame, setHasFrame] = useState(false);
  const [hasSource, setHasSource] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [manual, setManual] = useState<boolean | null>(null);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const data = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    let inView = false;
    const sync = () => {
      const shouldPlay = inView && !document.hidden && (manual ?? (!motion.matches && !data?.saveData && window.innerWidth > 670));
      if (shouldPlay) {
        setHasSource(true);
        void video.current?.play().catch(() => {});
      } else video.current?.pause();
    };
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }, { threshold: 0.25 });
    if (panel.current) observer.observe(panel.current);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => { observer.disconnect(); motion.removeEventListener("change", sync); document.removeEventListener("visibilitychange", sync); };
  }, [manual, hasSource]);
  return (
    <figure className="proof-figure">
      <div className="proof-window">
        <span className="proof-window__lights" aria-hidden="true"><i/><i/><i/></span>
        <span>retrieval-lens / benchmark</span>
        <span className="proof-window__tag">01 · ML EVALUATION</span>
      </div>
      <div className="proof-media" ref={panel}>
        <img className="proof-poster" src="/proof/retrieval-poster.webp" width="960" height="600" alt="MiniLM ranking on SciFact improves from 0.648 to 0.715 nDCG@10; FiQA drops from 0.369 to 0.320 in a separate fine-tuning run." fetchPriority="high" />
        {!unavailable && <video ref={video} src={hasSource ? "/proof/retrieval-preview.mp4" : undefined} muted playsInline loop preload="none" aria-hidden="true" tabIndex={-1}
          data-playing={hasFrame} onPlaying={() => { setHasFrame(true); setPlaying(true); }} onPause={() => setPlaying(false)} onError={() => setUnavailable(true)} />}
      </div>
      <figcaption className="proof-caption">
        <span>Reproducible results · 4 BEIR datasets</span>
        {!unavailable && <button type="button" onClick={() => setManual(!playing)} aria-label={playing ? "Pause benchmark preview" : "Play benchmark preview"}>
          {playing ? <Pause size={13} /> : <Play size={13} />} {playing ? "Pause" : "Play preview"}
        </button>}
      </figcaption>
    </figure>
  );
}

export function PortfolioFront() {
  return (
    <section id="home" className="proof-front">
      <div className="proof-wrap proof-hero">
        <div className="proof-copy">
          <p className="proof-eyebrow"><span/> SEATTLE, WA <span className="proof-divider">/</span> AVAILABLE JULY 2027</p>
          <h1>Vishal Krishna<br className="proof-name-break" /> Kumar<span>.</span></h1>
          <p className="proof-role">Software Engineer · Applied AI &amp; ML</p>
          <p className="proof-intro">I build AI features and the tools to test whether they work. My work spans production RAG, retrieval benchmarks, and backend engineering.</p>
          <div className="proof-actions">
            <a className="proof-primary" href="#selected-work">Explore my work <ArrowDown size={16}/></a>
            <a className="proof-secondary" href="#summary">Recruiter summary <ArrowUpRight size={16}/></a>
          </div>
          <div className="proof-meta"><a href="/vishal_krishna_kumar_resume.pdf" target="_blank" rel="noreferrer">Résumé PDF <ArrowUpRight size={13}/></a><a href="mailto:vishalkrishnakkr@gmail.com"><Mail size={14}/> Email me</a></div>
        </div>
        <BenchmarkVideo />
      </div>
      <div className="proof-wrap">
        <ul className="proof-facts" aria-label="Career snapshot">
          <li><span>01 / INDUSTRY</span><strong>Production RAG</strong><small>AI engineering internship at Hirello.ai</small></li>
          <li><span>02 / INDEPENDENT WORK</span><strong>4 benchmark datasets</strong><small>Retrieval Lens · 32 automated tests</small></li>
          <li><span>03 / EDUCATION</span><strong>M.S. Computer Science</strong><small>City University of Seattle · June 2027</small></li>
        </ul>
      </div>
    </section>
  );
}

export function SelectedProof() {
  return (
    <section id="selected-work" className="proof-selected">
      <div className="proof-wrap">
        <div className="proof-selected-head"><div><p className="proof-eyebrow"><span/> PROJECT INDEX / 01–03</p><h2>Selected work</h2></div><p>Each project shows what I built, how I tested it, and where to see the code.</p></div>
        <div className="proof-projects">
          <article className="proof-card proof-card--feature">
            <div className="proof-card__text">
              <p className="proof-eyebrow">01 / INFORMATION RETRIEVAL</p><h3>Retrieval Lens</h3>
              <p>Benchmarked sparse, dense, and hybrid search on four BEIR datasets. Built a query explorer to see exactly where retrieval improves and where it regresses.</p>
              <div className="proof-card__links"><a href={dashboard}>Live benchmark <ArrowUpRight size={15}/></a><a href={`${repo}/retrieval-lens`}><Github size={15}/> Source code</a></div>
              <SignalPaths />
            </div>
            <div className="proof-card__data" aria-label="SciFact and FiQA ranking results from separate MiniLM fine-tuning runs">
              <span>MINILM · BASELINE → FINE-TUNED</span><strong>0.648 → <em>0.715</em></strong><small>SciFact · nDCG@10</small>
              <strong>0.369 → <em>0.320</em></strong><small>FiQA · nDCG@10 · separate run</small>
            </div>
          </article>
          <article className="proof-card proof-card--aero">
            <img src="/aeroforge-02_cfd.png" alt="CFD visualization from AeroForge-TRIAD research" width="1200" height="600" loading="lazy"/>
            <div className="proof-card__text"><p className="proof-eyebrow">02 / RESEARCH IN PROGRESS</p><h3>AeroForge-TRIAD</h3><p>Tested whether neural surrogate gradients agree with CFD adjoint gradients in aerodynamic optimization.</p><div className="proof-card__links"><a href="#/blog/aeroforge-certified-gradients">Read the study notes <ArrowUpRight size={15}/></a><a href={`${repo}/AeroForge-TRIAD`}><Github size={15}/> Source code</a></div></div>
          </article>
          <article className="proof-card proof-card--chunk">
            <div className="proof-chunks" aria-hidden="true"><b>source document</b><div><i/><i/><i/><i/></div><b>retrieved context</b><div><i/><i/><i/><i/></div><span>CHANGE THE SPLIT. MEASURE THE EFFECT.</span></div>
            <div className="proof-card__text"><p className="proof-eyebrow">03 / RAG EVALUATION</p><h3>chunkaudit</h3><p>Built an audit tool to measure how chunk boundaries change retrieval quality across 10,570 SQuAD questions.</p><div className="proof-card__links"><a href="#/blog/chunking-cuts-the-answer">See the findings <ArrowUpRight size={15}/></a><a href={`${repo}/chunkaudit`}><Github size={15}/> Source code</a></div></div>
          </article>
        </div>
        <div className="proof-more"><a href="#projects">Browse all projects <ArrowDown size={16}/></a></div>
      </div>
    </section>
  );
}
