"use client";

import { useState } from "react";
import skillDocs from "@/data/skillDocs";

export default function Skills({ skills }) {
  const [active, setActive] = useState("All");
  const groups = ["All", ...skills.map((s) => s.group)];
  const shown = active === "All" ? skills : skills.filter((s) => s.group === active);

  return (
    <div>
      <div className="filters" role="group" aria-label="Filter skills">
        {groups.map((g) => (
          <button key={g} type="button" aria-pressed={g === active} onClick={() => setActive(g)}>
            {g}
          </button>
        ))}
      </div>
      <div className="skill-grid">
        {shown.map((s) => (
          <section key={s.group}>
            <h3>{s.group}</h3>
            <ul>
              {s.items.map((item) => (
                <li key={item}>
                  <a href={skillDocs[item]} target="_blank" rel="noopener noreferrer" aria-label={`${item} official documentation (opens in a new tab)`}>
                    <span>{item}</span><span className="skill-link-icon" aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
