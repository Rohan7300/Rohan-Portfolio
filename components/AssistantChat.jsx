"use client";

import { useEffect, useRef, useState } from "react";

const starters = [
  "How should I roll back a failed deployment?",
  "What should a Kubernetes readiness probe check?",
  "How can I make alerts more useful?",
];

export default function AssistantChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Ask me about DevOps, Kubernetes, releases, or observability. I can explain ideas, but I cannot inspect or change this site." },
  ]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [assistantReady, setAssistantReady] = useState(false);
  const transcriptRef = useRef(null);

  useEffect(() => {
    if (transcriptRef.current) transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
  }, [messages, sending]);

  useEffect(() => {
    let active = true;
    fetch("/api/site-config", { cache: "no-store" })
      .then((response) => response.json())
      .then((config) => { if (active) setAssistantReady(Boolean(config.assistantReady)); })
      .catch(() => { if (active) setAssistantReady(false); });
    return () => { active = false; };
  }, []);

  async function sendMessage(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;

    const nextMessages = [...messages, { role: "user", content: text }].slice(-8);
    setMessages(nextMessages);
    setDraft("");
    setError("");
    setSending(true);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "The assistant could not answer right now.");
      setMessages((current) => [...current, { role: "assistant", content: result.answer }]);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="assistant-widget">
      {open && (
        <section className="assistant-panel" role="dialog" aria-label="DevOps assistant" aria-modal="false">
          <div className="assistant-header">
            <div><p className="section-kicker">Field assistant</p><h2>Ask about DevOps</h2></div>
            <button type="button" className="assistant-close" onClick={() => setOpen(false)} aria-label="Close assistant">×</button>
          </div>
          <p className="assistant-safety">Text answers only. No account, website, or database access.</p>
          <div className="assistant-transcript" ref={transcriptRef} role="log" aria-live="polite" aria-relevant="additions text">
            {messages.map((message, index) => (
              <p className={`assistant-message assistant-${message.role}`} key={`${message.role}-${index}`}>{message.content}</p>
            ))}
            {sending && <p className="assistant-message assistant-busy">Thinking…</p>}
          </div>
          {!assistantReady && <p className="assistant-unavailable" role="status">The assistant is unavailable until the site owner configures a private Google AI Studio key.</p>}
          {assistantReady && messages.length === 1 && (
            <div className="assistant-starters" aria-label="Suggested questions">
              {starters.map((starter) => <button key={starter} type="button" onClick={() => setDraft(starter)}>{starter}</button>)}
            </div>
          )}
          {error && <p className="assistant-error" role="status">{error}</p>}
          <form className="assistant-form" onSubmit={sendMessage}>
            <label className="sr-only" htmlFor="assistant-message">Ask a DevOps question</label>
            <textarea id="assistant-message" rows={2} maxLength={1200} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={assistantReady ? "Ask a practical question…" : "Assistant not configured"} disabled={!assistantReady || sending} />
            <button className="button button-coral" type="submit" aria-label="Send question" disabled={!assistantReady || !draft.trim() || sending}>Send <span aria-hidden="true">↗</span></button>
          </form>
        </section>
      )}
      <button className="assistant-launcher" type="button" aria-expanded={open} aria-label={open ? "Close DevOps assistant" : "Open DevOps assistant"} onClick={() => setOpen((current) => !current)}>
        <span aria-hidden="true">{open ? "×" : "?"}</span><span>{open ? "Close" : "Ask DevOps"}</span>
      </button>
    </div>
  );
}