import React from 'react';

/** Highlight matching term inside an example sentence using a marker pen style. */
export function highlightTerm(text: string, term: string): React.ReactNode {
  const t = term.trim();
  if (!t) return text;
  const escaped = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped}\\w*)`, 'gi'));
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="ui-mark">
        {p}
      </mark>
    ) : (
      <React.Fragment key={i}>{p}</React.Fragment>
    )
  );
}
