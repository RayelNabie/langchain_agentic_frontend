import { ToolCallLog } from '../lib/api';

export default function ToolCallList({ toolCalls }: { toolCalls: ToolCallLog[] }) {
  return (
    <details className="tool-call-list" data-testid="tool-call-list">
      <summary className="tool-call-list__summary">Tools gebruikt ({toolCalls.length})</summary>
      <ul className="tool-call-list__items">
        {toolCalls.map((tc, i) => (
          <li key={i} className="tool-call-list__item" data-testid={`tool-call-${tc.tool}`}>
            <span className="tool-call-list__tool-name">{tc.tool}</span>
            <span className={`tool-call-list__status tool-call-list__status--${tc.status}`}>{tc.status}</span>
            <pre className="tool-call-list__code">{JSON.stringify(tc.input, null, 2)}</pre>
            <p className="tool-call-list__output">{tc.output}</p>
          </li>
        ))}
      </ul>
    </details>
  );
}
