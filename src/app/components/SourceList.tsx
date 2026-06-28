import { Source } from '../lib/api';

export default function SourceList({ sources }: { sources: Source[] }) {
  return (
    <details className="source-list">
      <summary className="source-list__summary">Bronnen ({sources.length})</summary>
      <ul className="source-list__items">
        {sources.map((s, i) => (
          <li key={i} className="source-list__item">
            <span className="source-list__filename">{s.source}</span>
            <p className="source-list__excerpt">{s.content.slice(0, 200)}{s.content.length > 200 ? '…' : ''}</p>
          </li>
        ))}
      </ul>
    </details>
  );
}
