import profile from "@/data/profile";
import Skills from "@/components/Skills";

const fmt = (ym) =>
  new Date(`${ym}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

export default function About() {
  return (
    <main className="inner-page">
      <header className="page-heading">
        <p className="section-kicker">About me · {profile.location}</p>
        <h1>Making the complex<br />feel <em>manageable.</em></h1>
        <p className="page-intro">{profile.summary}</p>
      </header>

      <section className="about-note" aria-labelledby="approach-title">
        <p className="section-kicker">How I think about the work</p>
        <div>
          <h2 id="approach-title">Calm systems<br />make room for<br /><em>good work.</em></h2>
          <p>I like infrastructure that is easy to understand at 2 a.m. and releases that leave a clear trail behind them. That means repeatable automation, practical monitoring, and rollback plans people have actually rehearsed.</p>
        </div>
      </section>

      <section className="resume-section" aria-labelledby="experience-title">
        <div className="section-topline">
          <div><p className="section-kicker">Where I&apos;ve been</p><h2 id="experience-title">Experience</h2></div>
          <span className="section-count">02 ROLES</span>
        </div>
        <ol className="experience-list">
          {profile.experience.map((job) => (
            <li key={job.company + job.start}>
              <time>{fmt(job.start)} — {fmt(job.end)}</time>
              <div>
                <h3>{job.title}</h3>
                <p className="experience-company">{job.company} <span>·</span> {job.place}</p>
                <ul>{job.points.map((point) => <li key={point}>{point}</li>)}</ul>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="resume-section skills-section" aria-labelledby="skills-title">
        <div className="section-topline">
          <div><p className="section-kicker">Tools I reach for</p><h2 id="skills-title">Skills &amp; practice</h2></div>
        </div>
        <Skills skills={profile.skills} />
      </section>

      <section className="education-section" aria-labelledby="education-title">
        <p className="section-kicker">The foundations</p>
        <h2 id="education-title">Education</h2>
        <div className="education-list">
          {profile.education.map((item) => (
            <div key={item.school}>
              <span>{item.years}</span>
              <p><strong>{item.degree}</strong><br />{item.school}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}