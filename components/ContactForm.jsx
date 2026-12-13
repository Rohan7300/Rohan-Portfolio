"use client";

import { useState } from "react";

export default function ContactForm() {
  const [status, setStatus] = useState({ state: "idle", text: "" });

  async function onSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    setStatus({ state: "sending", text: "Sending…" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error ?? "Could not send the message.");
      form.reset();
      setStatus({ state: "done", text: "Message sent. I'll reply by email." });
    } catch (err) {
      setStatus({ state: "error", text: err.message });
    }
  }

  return (
    <form onSubmit={onSubmit} className="contact-form">
      <label>
        Name
        <input name="name" required minLength={2} maxLength={80} autoComplete="name" />
      </label>
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={10} maxLength={2000} rows={5} />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
      <button type="submit" disabled={status.state === "sending"}>Send message</button>
      <p role="status" className={`status ${status.state}`}>{status.text}</p>
    </form>
  );
}
