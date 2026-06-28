export type ToolCallLog = { tool: string; input: unknown; output: string };
export type Source = { content: string; source: string };

export type StorySettings = {
  requireAcceptanceCriteria: boolean;
  requireDescription: boolean;
  requireDueDate: boolean;
  autoAssign: boolean;
};

export type ChatRequest = {
  prompt: string;
  stream?: boolean;
  sessionId?: string;
  boardId?: string;
  listId?: string;
  settings?: Partial<StorySettings>;
};

export type SSEEvent =
  | { type: 'token'; content: string }
  | { type: 'tool_start'; tool: string; input: unknown }
  | { type: 'tool_end'; tool: string; output: string }
  | { type: 'done'; toolCalls: ToolCallLog[]; sources: Source[] };

function postJSON(path: string, body: unknown): Promise<Response> {
  return fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export function postChat(body: ChatRequest): Promise<Response> {
  return postJSON('/api/chat', body);
}

export type DocumentUploadRequest = { boardId?: string; source: string; content: string };

export function postDocument(body: DocumentUploadRequest): Promise<Response> {
  return postJSON('/api/documents', body);
}
