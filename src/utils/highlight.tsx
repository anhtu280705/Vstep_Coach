import React from 'react';

/** Emphasize matching term inside an example sentence using the accent hue. */
export function highlightTerm(text: string, term: string): React.ReactNode {
  const t = term.trim();
  if (!t) return text;
  const escaped = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped}\\w*)`, 'gi'));
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      <span key={i} className="font-semibold text-[var(--accent)]">
        {p}
      </span>
    ) : (
      <React.Fragment key={i}>{p}</React.Fragment>
    )
  );
}
