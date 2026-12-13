"use client";

import { useEffect, useState } from "react";

const storageKey = "rohan-community-preview-v1";
const seedPosts = [
  {
    id: "welcome-note",
    name: "Mira · platform engineer",
    text: "What is one small change that made your deploy days noticeably calmer? For me it was putting the rollback command right beside the release checklist.",
    image: "",
    comments: [{ id: "welcome-reply", name: "Arun", text: "A one-click link to the dashboard for the service being deployed." }],
    time: "A conversation starter",
  },
  {
    id: "observability-note",
    name: "DevOps community",
    text: "A good alert should leave you with a useful next step, not just a number that turned red. Curious how other teams write theirs.",
    image: "",
    comments: [],
    time: "A conversation starter",
  },
];

export default function CommunityBoard() {
  const [posts, setPosts] = useState(seedPosts);
  const [displayName, setDisplayName] = useState("");
  const [nameDraft, setNameDraft] = useState("");
  const [joining, setJoining] = useState(false);
  const [thought, setThought] = useState("");
  const [image, setImage] = useState("");
  const [imageName, setImageName] = useState("");
  const [commentDrafts, setCommentDrafts] = useState({});
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey) || "{}");
      queueMicrotask(() => {
        if (!active) return;
        if (typeof saved.displayName === "string") setDisplayName(saved.displayName);
        if (Array.isArray(saved.posts)) setPosts(saved.posts);
      });
    } catch {
      queueMicrotask(() => {
        if (active) setNotice("Saved preview data could not be read. You can still join this session.");
      });
    }

    return () => { active = false; };
  }, []);

  function savePreview(nextPosts, nextName = displayName) {
    setPosts(nextPosts);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ displayName: nextName, posts: nextPosts }));
      setNotice("Saved on this device only.");
    } catch {
      setNotice("Browser storage is full. This update will last until you leave the page.");
    }
  }

  function join(event) {
    event.preventDefault();
    const cleanName = nameDraft.trim().slice(0, 40);
    if (!cleanName) return;
    setDisplayName(cleanName);
    setJoining(false);
    setNameDraft("");
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ displayName: cleanName, posts }));
      setNotice("You joined this local preview.");
    } catch {
      setNotice("You joined for this session. Browser storage is unavailable.");
    }
  }

  function leavePreview() {
    setDisplayName("");
    setJoining(false);
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey) || "{}");
      window.localStorage.setItem(storageKey, JSON.stringify({ ...saved, displayName: "" }));
    } catch {
      setNotice("You left this session.");
    }
  }

  function chooseImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setNotice("Choose an image file to attach.");
      return;
    }
    if (file.size > 320 * 1024) {
      setNotice("For this local preview, images must be smaller than 320 KB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImage(String(reader.result));
      setImageName(file.name);
      setNotice("");
    };
    reader.onerror = () => setNotice("That image could not be loaded. Try another file.");
    reader.readAsDataURL(file);
  }

  function addPost(event) {
    event.preventDefault();
    const cleanThought = thought.trim();
    if (!displayName || (!cleanThought && !image)) return;
    const nextPosts = [{
      id: `post-${Date.now()}`,
      name: displayName,
      text: cleanThought,
      image,
      comments: [],
      time: "Just now",
    }, ...posts];
    savePreview(nextPosts);
    setThought("");
    setImage("");
    setImageName("");
    event.currentTarget.reset();
  }

  function addComment(event, postId) {
    event.preventDefault();
    if (!displayName) return;
    const cleanComment = (commentDrafts[postId] || "").trim();
    if (!cleanComment) return;
    const nextPosts = posts.map((post) => post.id === postId
      ? { ...post, comments: [...post.comments, { id: `reply-${Date.now()}`, name: displayName, text: cleanComment }] }
      : post);
    savePreview(nextPosts);
    setCommentDrafts((current) => ({ ...current, [postId]: "" }));
  }

  return (
    <section className="community-section" aria-labelledby="community-title">
      <div className="community-heading">
        <div>
          <p className="section-kicker">Open thread</p>
          <h2 id="community-title">The ops room</h2>
          <p>Trade a lesson, ask a question, or share a small win from your week.</p>
        </div>
        {displayName ? (
          <div className="member-status">
            <span className="member-mark">{displayName.slice(0, 1).toUpperCase()}</span>
            <span>Here as <strong>{displayName}</strong></span>
            <button type="button" className="text-button" onClick={leavePreview}>Leave</button>
          </div>
        ) : (
          <button type="button" className="button button-ink" onClick={() => setJoining((open) => !open)}>
            Join the conversation <span aria-hidden="true">↗</span>
          </button>
        )}
      </div>

      {joining && !displayName && (
        <form className="join-form" onSubmit={join}>
          <label htmlFor="display-name">Choose a display name</label>
          <input id="display-name" value={nameDraft} onChange={(event) => setNameDraft(event.target.value)} maxLength={40} required placeholder="How should we call you?" />
          <button className="button button-coral" type="submit">Continue <span aria-hidden="true">→</span></button>
        </form>
      )}

      <p className="preview-note">Local preview: posts and your display name are saved only in this browser. This is not a shared account or live community yet.</p>

      {displayName && (
        <form className="post-composer" onSubmit={addPost}>
          <label className="composer-label" htmlFor="thought">Share a thought with the room</label>
          <textarea id="thought" value={thought} onChange={(event) => setThought(event.target.value)} maxLength={600} rows={3} placeholder="What have you learned, fixed, or wondered about lately?" />
          {image && <div className="image-attachment" role="img" aria-label={`Attached image: ${imageName}`} style={{ backgroundImage: `url("${image}")` }} />}
          <div className="composer-actions">
            <label className="upload-control" htmlFor="post-image">Add image <span aria-hidden="true">＋</span></label>
            <input id="post-image" type="file" accept="image/*" onChange={chooseImage} />
            {imageName && <span className="attachment-name">{imageName}</span>}
            <button className="button button-ink" type="submit" disabled={!thought.trim() && !image}>Post to preview <span aria-hidden="true">↗</span></button>
          </div>
        </form>
      )}

      {notice && <p className="board-notice" role="status">{notice}</p>}

      <div className="post-list">
        {posts.map((post) => (
          <article className="community-post" key={post.id}>
            <div className="post-byline">
              <span className="post-avatar">{post.name.slice(0, 1).toUpperCase()}</span>
              <div><strong>{post.name}</strong><span>{post.time}</span></div>
            </div>
            {post.text && <p className="post-copy">{post.text}</p>}
            {post.image && <div className="post-image" role="img" aria-label="Image shared with this post" style={{ backgroundImage: `url("${post.image}")` }} />}
            <div className="post-replies">
              {post.comments.map((comment) => (
                <p className="reply" key={comment.id}><strong>{comment.name}</strong> {comment.text}</p>
              ))}
              {displayName ? (
                <form className="reply-form" onSubmit={(event) => addComment(event, post.id)}>
                  <input
                    aria-label={`Reply to ${post.name}`}
                    value={commentDrafts[post.id] || ""}
                    onChange={(event) => setCommentDrafts((current) => ({ ...current, [post.id]: event.target.value }))}
                    maxLength={240}
                    placeholder="Add a thoughtful reply..."
                  />
                  <button type="submit" aria-label="Send reply" disabled={!(commentDrafts[post.id] || "").trim()}>↗</button>
                </form>
              ) : <p className="reply-prompt">Join the conversation to reply.</p>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}