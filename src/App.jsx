import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowRight, Check, Copy, List, X } from "@phosphor-icons/react";

const FluidMatter = lazy(() => import("./FluidMatter.jsx"));

const projects = [
  {
    id: "aster",
    number: "01",
    title: "Aster Mobility",
    year: "2026",
    summary: "An adaptive in-car experience that orchestrates autonomy, safety, and delight.",
    image: "/assets/aster-mobility.png",
    alt: "A futuristic mobility cockpit with a fluid lavender interface",
    role: "Experience strategy · Product design · Motion direction",
    detail: "Aster reframes the cockpit as a calm, adaptive environment. Navigation, energy and ambient feedback reorganize around the driver’s attention without adding visual noise.",
    color: "coral",
  },
  {
    id: "loom",
    number: "02",
    title: "Loom AI Workspace",
    year: "2025",
    summary: "An intelligent workspace where knowledge flows and teams think together.",
    image: "/assets/loom-workspace.png",
    alt: "A light AI research workspace with a lavender knowledge graph",
    role: "Product strategy · Interaction design · Design systems",
    detail: "Loom helps research teams move from scattered evidence to shared understanding. The interface keeps sources visible while AI-generated connections remain traceable and editable.",
    color: "lavender",
  },
  {
    id: "nocturne",
    number: "03",
    title: "Nocturne Festival",
    year: "2024",
    summary: "A generative identity and digital stage that responds to sound, space, and people.",
    image: "/assets/nocturne-festival.png",
    alt: "A night music festival stage surrounded by generative particles",
    role: "Creative direction · Identity system · Creative code",
    detail: "Nocturne turns live sound into a responsive visual identity. One generative system connects the festival website, stage surfaces and audience moments across the city.",
    color: "plum",
  },
  {
    id: "tidegrid",
    number: "04",
    title: "Tidegrid Climate Atlas",
    year: "2023",
    summary: "A living atlas that turns climate data into local understanding and action.",
    image: "/assets/tidegrid-atlas.png",
    alt: "A coastal climate map with luminous tide currents and risk points",
    role: "Information design · Data visualization · Public experience",
    detail: "Tidegrid layers sea-level projections with local stories and infrastructure. Residents can understand future conditions without losing the texture of the places they call home.",
    color: "teal",
  },
];

const experience = [
  ["2024 — Now", "Independent Designer", "Shanghai / Remote"],
  ["2021 — 2024", "Senior Product Designer", "Aster Lab"],
  ["2018 — 2021", "Interaction Designer", "Northline Studio"],
];

const skills = [
  "Product strategy",
  "Interaction design",
  "Creative coding",
  "Data visualization",
  "Design systems",
  "Motion direction",
];

function usePageProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);
  return progress;
}

function SiteHeader({ menuOpen, setMenuOpen }) {
  const links = [["Work", "#work"], ["About", "#about"], ["Contact", "#contact"]];
  return (
    <header className="site-header">
      <a className="wordmark" href="#top" aria-label="Soft Matter Studio, back to top">
        Soft Matter Studio <span aria-hidden="true" />
      </a>
      <nav className="desktop-nav" aria-label="Main navigation">
        {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
      </nav>
      <button className="menu-trigger" type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen((value) => !value)}>
        {menuOpen ? <X size={22} /> : <List size={22} />}
      </button>
      <AnimatePresence>
        {menuOpen && (
          <motion.nav className="mobile-nav" aria-label="Mobile navigation" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            {links.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setMenuOpen(false)}>
                {label}<ArrowRight size={20} />
              </a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function ProjectRow({ project, index, setActiveProject, setSelectedProject }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.article
      className="project-row"
      id={`project-${project.id}`}
      onViewportEnter={() => setActiveProject(index)}
      viewport={{ amount: 0.5 }}
      initial={reduceMotion ? false : { opacity: 0, y: 64 }}
      whileInView={reduceMotion ? {} : { opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="project-copy">
        <p className="project-number">{project.number}</p>
        <h3>{project.title}</h3>
        <p className="project-year">{project.year}</p>
        <p className="project-summary">{project.summary}</p>
        <button className="text-link" type="button" onClick={() => setSelectedProject(project)}>
          View project <ArrowRight size={18} weight="light" />
        </button>
      </div>
      <button className="project-visual" type="button" aria-label={`Open ${project.title} project details`} onClick={() => setSelectedProject(project)}>
        <img src={project.image} alt={project.alt} />
        <span className={`project-tone project-tone--${project.color}`} aria-hidden="true" />
        <span className="visual-label"><span>{project.number}</span><ArrowRight size={20} weight="light" /></span>
      </button>
    </motion.article>
  );
}

function ProjectDialog({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;
    const onKeyDown = (event) => event.key === "Escape" && onClose();
    document.body.classList.add("modal-open");
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("modal-open");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div className="dialog-backdrop" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
          <motion.section className="project-dialog" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title" initial={{ opacity: 0, y: 36, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.98 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
            <button className="dialog-close" type="button" onClick={onClose} aria-label="Close project"><X size={22} /></button>
            <img src={project.image} alt={project.alt} />
            <div className="dialog-content">
              <p className="section-kicker">{project.number} / {project.year}</p>
              <h2 id="project-dialog-title">{project.title}</h2>
              <p className="dialog-detail">{project.detail}</p>
              <p className="dialog-role">{project.role}</p>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ContactDialog({ open, onClose }) {
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const email = "hello@miralin.example";

  useEffect(() => {
    if (!open) {
      setSent(false);
      setCopied(false);
      return undefined;
    }
    const onKeyDown = (event) => event.key === "Escape" && onClose();
    document.body.classList.add("modal-open");
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("modal-open");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="dialog-backdrop" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
          <motion.section className="contact-dialog" role="dialog" aria-modal="true" aria-labelledby="contact-dialog-title" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
            <button className="dialog-close" type="button" onClick={onClose} aria-label="Close contact form"><X size={22} /></button>
            {sent ? (
              <div className="contact-success" aria-live="polite">
                <Check size={34} weight="light" />
                <p className="section-kicker">Message received</p>
                <h2>Thank you.</h2>
                <p>This demo enquiry is ready for the next step.</p>
                <button className="primary-button" type="button" onClick={onClose}>Return to the site <ArrowRight size={18} /></button>
              </div>
            ) : (
              <form onSubmit={(event) => { event.preventDefault(); setSent(true); }}>
                <p className="section-kicker">New collaboration</p>
                <h2 id="contact-dialog-title">Tell me about your idea.</h2>
                <label>Your name<input name="name" autoComplete="name" required /></label>
                <label>Email<input name="email" type="email" autoComplete="email" required /></label>
                <label>Project brief<textarea name="brief" rows="4" required /></label>
                <div className="form-actions">
                  <button className="primary-button" type="submit">Send enquiry <ArrowRight size={18} /></button>
                  <button className="copy-button" type="button" onClick={copyEmail}>{copied ? <Check size={18} /> : <Copy size={18} />}{copied ? "Copied" : email}</button>
                </div>
              </form>
            )}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function App() {
  const pageProgress = usePageProgress();
  const reduceMotion = useReducedMotion();
  const [activeProject, setActiveProject] = useState(0);
  const [selectedProject, setSelectedProject] = useState(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const matterPhase = useMemo(() => activeProject / Math.max(projects.length - 1, 1), [activeProject]);

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Suspense fallback={null}>
        <FluidMatter scrollProgress={pageProgress} projectPhase={matterPhase} reducedMotion={Boolean(reduceMotion)} />
      </Suspense>
      <SiteHeader menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <main id="main-content">
        <section className="hero section-shell" id="top">
          <motion.div className="hero-copy" initial={reduceMotion ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
            <p className="hero-name">Mira Lin / 林弥</p>
            <h1>
              I turn
              <em>complex<span className="mobile-break"><br /></span> systems</em>
              <span className="hero-line">into vivid,</span>
              <em>human<span className="mobile-break"><br /></span> interfaces.</em>
            </h1>
            <div className="hero-meta">
              <p>Digital product designer<br />& creative technologist</p>
              <p>Shanghai / Remote</p>
            </div>
            <div className="hero-actions">
              <a className="primary-button" href="#work">View selected work <ArrowRight size={18} /></a>
              <button className="secondary-button" type="button" onClick={() => setContactOpen(true)}>Start a project <ArrowRight size={18} /></button>
            </div>
          </motion.div>
          <p className="matter-note">A digital material that<br />adapts to data, context,<br />and human intent.<span aria-hidden="true" /></p>
          <a className="scroll-cue" href="#work" aria-label="Scroll to selected work">Scroll to explore <ArrowDown size={18} weight="light" /></a>
        </section>

        <section className="works section-shell" id="work">
          <div className="section-heading">
            <p className="section-kicker">Selected works</p>
            <p>Four projects across mobility, AI, culture, and climate.</p>
          </div>
          <div className="project-list">
            {projects.map((project, index) => <ProjectRow key={project.id} project={project} index={index} setActiveProject={setActiveProject} setSelectedProject={setSelectedProject} />)}
          </div>
        </section>

        <section className="about section-shell" id="about">
          <motion.div className="about-intro" initial={reduceMotion ? false : { opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }}>
            <p className="section-kicker">About</p>
            <h2>I design at the intersection of systems, aesthetics, and emotion.</h2>
            <p>With a background in product design and creative technology, I partner with forward-thinking teams to craft experiences that are intelligent, expressive, and deeply human.</p>
            <div className="skills-grid" aria-label="Skills">{skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
          </motion.div>

          <div className="experience-column">
            <p className="section-kicker">Experience</p>
            <ol>{experience.map(([year, role, place]) => <li key={year}><span aria-hidden="true" /><p>{year}</p><strong>{role}</strong><small>{place}</small></li>)}</ol>
          </div>

          <div className="contact-column" id="contact">
            <p className="section-kicker">Let’s build something</p>
            <h2>Start<br />a project</h2>
            <p>I’m available for select collaborations. Tell me about your idea.</p>
            <button className="primary-button" type="button" onClick={() => setContactOpen(true)}>Start a project <ArrowRight size={18} /></button>
            <button className="email-link" type="button" onClick={() => setContactOpen(true)}>hello@miralin.example</button>
            <p className="location">Shanghai / Remote</p>
          </div>
        </section>
      </main>
      <footer><span>© 2026 Mira Lin</span><span>Designed in Shanghai</span><a href="#top">Back to top</a></footer>
      <ProjectDialog project={selectedProject} onClose={() => setSelectedProject(null)} />
      <ContactDialog open={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
