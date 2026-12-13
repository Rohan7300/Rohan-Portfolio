import Link from "next/link";
import profile from "@/data/profile";
import ProjectGallery from "@/components/ProjectGallery";

const projects = [
  {
    number: "01",
    name: "Release without the rush",
    type: "CI/CD · GitLab · AWS",
    description: "A repeatable pipeline that takes a change from merge to production with a clear rollback path.",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1800&q=85",
    imageAlt: "Close-up of a detailed computer circuit board",
    color: "coral",
  },
  {
    number: "02",
    name: "Kubernetes, made observable",
    type: "EKS · Monitoring · Deployments",
    description: "A practical cluster setup for shipping containerized apps and spotting trouble before users do.",
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1800&q=85",
    imageAlt: "Illuminated servers in a data center",
    color: "mint",
  },
  {
    number: "03",
    name: "Infrastructure that stays legible",
    type: "AWS · Networking · Security",
    description: "Cloud foundations with deliberate access, dependable routing and a useful view of resource health.",
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1800&q=85",
    imageAlt: "Abstract view of a connected digital world",
    color: "blue",
  },
];

export default function Home() {
  return (
    <>
      <section className="home-hero" aria-labelledby="hero-title">
        <div className="hero-shade" />
        <div className="hero-inner">
          <p className="eyebrow hero-eyebrow"><span className="status-dot" /> {profile.role} · {profile.location}</p>
          <h1 id="hero-title">Rohan<br />Negi<span className="hero-period">.</span></h1>
          <p className="hero-copy">I make releases feel less like a leap of faith and more like a well-run system.</p>
          <div className="hero-actions">
            <Link className="button button-coral" href="#work">Explore my work <span aria-hidden="true">↘</span></Link>
            <Link className="hero-text-link" href="/contact">Let&apos;s talk <span aria-hidden="true">↗</span></Link>
          </div>
          <p className="hero-note">Cloud infrastructure · Kubernetes · Release engineering</p>
        </div>
        <span className="hero-index">INDEPENDENTLY BUILT / 2026</span>
      </section>

      <main className="page-content">
        <section className="intro-band" aria-labelledby="intro-title">
          <p className="section-kicker">A little about my work</p>
          <div className="intro-copy">
            <h2 id="intro-title">Good infrastructure<br />should feel <em>quiet.</em></h2>
            <div>
              <p>{profile.summary}</p>
              <Link className="underlined-link" href="/about">More about me <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </section>

        <section className="work-section" id="work" aria-labelledby="work-title">
          <div className="section-topline">
            <div>
              <p className="section-kicker">Selected field notes</p>
              <h2 id="work-title">Systems in motion</h2>
            </div>
            <span className="section-count">01 — 03</span>
          </div>
          <ProjectGallery projects={projects} />
        </section>

        <section className="journal-teaser" aria-labelledby="journal-title">
          <div>
            <p className="section-kicker">The journal</p>
            <h2 id="journal-title">Things I&apos;m learning<br />and keeping.</h2>
          </div>
          <div className="journal-teaser-copy">
            <p>Notes from the DevOps trenches: safer deployments, useful observability, and the small habits that make production calmer.</p>
            <Link className="button button-ink" href="/blog">Read the journal <span aria-hidden="true">↗</span></Link>
          </div>
          <span className="journal-mark" aria-hidden="true">R.</span>
        </section>
      </main>
    </>
  );
}
