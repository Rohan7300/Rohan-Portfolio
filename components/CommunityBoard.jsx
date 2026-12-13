"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { authClient } from "@/lib/auth-client";

function postedAt(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Just now" : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export default function CommunityBoard() {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const user = session?.user;
  const canParticipate = Boolean(user?.emailVerified && user?.twoFactorEnabled);
  const [posts, setPosts] = useState([]);
  const [thought, setThought] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [commentDrafts, setCommentDrafts] = useState({});
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!imagePreview) return undefined;
    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  useEffect(() => {
    let active = true;
    async function loadPosts() {
      try {
        const response = await fetch("/api/community", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "The community board could not be loaded.");
        if (active) setPosts(Array.isArray(result.posts) ? result.posts : []);
      } catch (error) {
        if (active) setNotice(error.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPosts();

    return () => { active = false; };
  }, []);

  function chooseImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setNotice("Choose a JPEG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setNotice("Images must be 2 MB or smaller.");
      event.target.value = "";
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setImageAlt("");
    setNotice("");
  }

  function removeImage() {
    setImageFile(null);
    setImagePreview("");
    setImageAlt("");
  }

  async function addPost(event) {
    event.preventDefault();
    const cleanThought = thought.trim();
    if (!canParticipate || (!cleanThought && !imageFile) || submitting) return;
    if (imageFile && imageAlt.trim().length < 3) {
      setNotice("Add a short description for the image.");
      return;
    }
    setSubmitting(true);
    setNotice("");
    try {
      const body = new FormData();
      body.set("text", cleanThought);
      if (imageFile) {
        body.set("image", imageFile);
        body.set("alt", imageAlt.trim());
      }
      const response = await fetch("/api/community", {
        method: "POST",
        body,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Your post could not be saved.");
      setPosts((current) => [result.post, ...current]);
      setThought("");
      removeImage();
      setNotice("Your post is now shared with the community.");
    } catch (error) {
      setNotice(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function addComment(event, postId) {
    event.preventDefault();
    if (!canParticipate || submitting) return;
    const cleanComment = (commentDrafts[postId] || "").trim();
    if (!cleanComment) return;
    setSubmitting(true);
    setNotice("");
    try {
      const response = await fetch(`/api/community/${encodeURIComponent(postId)}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: cleanComment }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Your reply could not be saved.");
      setPosts((current) => current.map((post) => post.id === postId
        ? { ...post, comments: [...(post.comments || []), result.comment] }
        : post));
      setCommentDrafts((current) => ({ ...current, [postId]: "" }));
    } catch (error) {
      setNotice(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="community-section" aria-labelledby="community-title">
      <div className="community-heading">
        <div>
          <p className="section-kicker">Open thread</p>
          <h2 id="community-title">The ops room</h2>
          <p>Trade a lesson, ask a question, or share a small win from your week.</p>
        </div>
        {canParticipate ? (
          <div className="member-status">
            <span className="member-mark">{user.name.slice(0, 1).toUpperCase()}</span>
            <span>Signed in as <strong>{user.name}</strong></span>
            <Link className="text-button" href="/account">Account</Link>
          </div>
        ) : sessionPending ? <span className="member-status">Checking account…</span>
          : <Link className="button button-ink" href="/account">Sign in to join <span aria-hidden="true">↗</span></Link>}
      </div>

      {user && !canParticipate && (
        <div className="community-gate">
          <p>Verify your email and enable authenticator MFA before posting or replying.</p>
          <Link className="underlined-link" href="/account">Secure your account <span aria-hidden="true">→</span></Link>
        </div>
      )}

      <p className="preview-note">Posts and replies are public. Sign-in requires a verified email and authenticator MFA. Avoid sharing private information; image uploads are not enabled.</p>

      {canParticipate && (
        <form className="post-composer" onSubmit={addPost}>
          <label className="composer-label" htmlFor="thought">Share a thought with the room</label>
          <textarea id="thought" value={thought} onChange={(event) => setThought(event.target.value)} maxLength={600} rows={3} placeholder="What have you learned, fixed, or wondered about lately?" />
          {imagePreview && (
            <div className="image-attachment">
              <Image src={imagePreview} alt={imageAlt || "Selected image preview"} width={1200} height={900} unoptimized />
              <label htmlFor="image-alt">Image description
                <input id="image-alt" value={imageAlt} onChange={(event) => setImageAlt(event.target.value)} maxLength={120} minLength={3} required placeholder="Describe the important details" />
              </label>
              <button className="text-button" type="button" onClick={removeImage}>Remove image</button>
            </div>
          )}
          <div className="composer-actions">
            <label className="upload-control">Attach image <span aria-hidden="true">＋</span>
              <input id="community-image" className="image-file-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseImage} />
            </label>
            <button className="button button-ink" type="submit" disabled={(!thought.trim() && !imageFile) || (imageFile && imageAlt.trim().length < 3) || submitting}>{submitting ? "Posting…" : "Post to community"} <span aria-hidden="true">↗</span></button>
          </div>
        </form>
      )}

      {notice && <p className="board-notice" role="status">{notice}</p>}

      <div className="post-list">
        {loading ? <p className="community-empty">Loading community threads…</p> : null}
        {!loading && !notice && posts.length === 0 ? <p className="community-empty">No threads yet. Start the first conversation.</p> : null}
        {!loading && notice && posts.length === 0 ? <p className="community-empty">The community board is unavailable right now.</p> : null}
        {posts.map((post) => (
          <article className="community-post" key={post.id}>
            <div className="post-byline">
              <span className="post-avatar">{post.name.slice(0, 1).toUpperCase()}</span>
              <div><strong>{post.name}</strong><span>{postedAt(post.createdAt)}</span></div>
            </div>
            {post.text && <p className="post-copy">{post.text}</p>}
            {post.image?.id && (
              <Image
                className="post-image"
                src={`/api/community/media/${encodeURIComponent(post.image.id)}`}
                alt={post.image.alt || "Image shared with this post"}
                width={1200}
                height={900}
                unoptimized
              />
            )}
            <div className="post-replies">
              {(post.comments || []).map((comment) => (
                <p className="reply" key={comment.id}><strong>{comment.name}</strong> {comment.text}<span className="reply-time"> · {postedAt(comment.createdAt)}</span></p>
              ))}
              {canParticipate ? (
                <form className="reply-form" onSubmit={(event) => addComment(event, post.id)}>
                  <input
                    aria-label={`Reply to ${post.name}`}
                    value={commentDrafts[post.id] || ""}
                    onChange={(event) => setCommentDrafts((current) => ({ ...current, [post.id]: event.target.value }))}
                    maxLength={240}
                    placeholder="Add a thoughtful reply..."
                  />
                  <button type="submit" aria-label="Send reply" disabled={!(commentDrafts[post.id] || "").trim() || submitting}>↗</button>
                </form>
              ) : <p className="reply-prompt">Join the conversation to reply.</p>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}