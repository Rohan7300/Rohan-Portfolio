import ContactForm from "@/components/ContactForm";
import profile from "@/data/profile";

export default function Contact() {
  return (
    <main className="inner-page contact-page">
      <header className="page-heading">
        <p className="section-kicker">Contact · Mohali, India</p>
        <h1>Have a good<br /><em>problem?</em></h1>
        <p className="page-intro">For thoughtful infrastructure work, release questions, or a conversation about making production a little calmer.</p>
      </header>

      <div className="contact-layout">
        <aside className="contact-aside">
          <p className="section-kicker">A direct line</p>
          <a className="contact-email" href={`mailto:${profile.email}`}>{profile.email}</a>
          <a className="contact-link" href={profile.linkedin} rel="noopener noreferrer" target="_blank">LinkedIn <span aria-hidden="true">↗</span></a>
          <p className="contact-time"><span className="status-dot" /> Usually replies within a couple of days</p>
        </aside>
        <section className="contact-form-wrap" aria-labelledby="contact-form-title">
          <p className="section-kicker">Send a note</p>
          <h2 id="contact-form-title">What are you working on?</h2>
          <ContactForm />
        </section>
      </div>
    </main>
  );
}