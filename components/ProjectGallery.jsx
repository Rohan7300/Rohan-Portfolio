"use client";

import { useState } from "react";

export default function ProjectGallery({ projects }) {
  const [active, setActive] = useState(0);
  const [touchStart, setTouchStart] = useState(null);
  const project = projects[active];

  function move(direction) {
    setActive((current) => (current + direction + projects.length) % projects.length);
  }

  function finishSwipe(event) {
    if (touchStart === null) return;
    const distance = event.clientX - touchStart;
    if (Math.abs(distance) > 45) move(distance < 0 ? 1 : -1);
    setTouchStart(null);
  }

  return (
    <div
      className={`project-slide project-${project.color}`}
      role="region"
      aria-roledescription="carousel"
      onPointerDown={(event) => setTouchStart(event.clientX)}
      onPointerUp={finishSwipe}
      onPointerCancel={() => setTouchStart(null)}
      aria-label="Selected work gallery. Swipe or use the controls to browse projects."
    >
      <div className="project-photo" role="img" aria-label={project.imageAlt} style={{ backgroundImage: `url("${project.image}")` }} />
      <div className="project-overlay" />
      <div className="project-content" aria-live="polite">
        <p className="project-type">{project.type}</p>
        <h3>{project.name}</h3>
        <p>{project.description}</p>
      </div>
      <div className="project-controls">
        <span className="project-number">{project.number} <span>/ 0{projects.length}</span></span>
        <div className="project-arrows">
          <button type="button" onClick={() => move(-1)} aria-label="Previous project">←</button>
          <button type="button" onClick={() => move(1)} aria-label="Next project">→</button>
        </div>
      </div>
      <div className="project-dots" role="group" aria-label="Choose a project">
        {projects.map((item, index) => (
          <button
            key={item.number}
            type="button"
            aria-label={`Show project ${index + 1}: ${item.name}`}
            aria-pressed={index === active}
            onClick={() => setActive(index)}
          />
        ))}
      </div>
    </div>
  );
}