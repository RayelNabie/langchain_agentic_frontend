'use client';
import { useCallback, useState } from 'react';
import { postChat, ToolCallLog, Source, StorySettings } from '../lib/api';
import { parseLine } from '../lib/parseSSE';

function getSessionId(): string {
  let id = localStorage.getItem('chatSessionId');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('chatSessionId', id);
  }
  return id;
}

export type Message = {
  role: 'user' | 'assistant';
  content: string;
  toolCalls?: ToolCallLog[];
  sources?: Source[];
};

type UseChatConfig = { boardId?: string; listId?: string; settings?: Partial<StorySettings> };

export function useChat({ boardId, listId, settings }: UseChatConfig = {}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTool, setActiveTool] = useState<string | null>(null);

  const send = useCallback(async (prompt: string) => {
    setMessages(prev => [...prev, { role: 'user', content: prompt }]);
    setLoading(true);
    setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

    try {
      const res = await postChat({
        prompt,
        stream: true,
        sessionId: getSessionId(),
        boardId: boardId || undefined,
        listId: listId || undefined,
        settings: settings || undefined,
      });

      if (!res.ok) {
        const text = await res.text();
        let msg = 'Onbekende fout';
        try { msg = (JSON.parse(text) as { error?: string }).error ?? msg; } catch {}
        setMessages(prev => {
          const msgs = [...prev];
          msgs[msgs.length - 1] = { role: 'assistant', content: `Fout: ${msg}` };
          return msgs;
        });
        return;
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop()!;

        for (const line of lines) {
          const event = parseLine(line);
          if (!event) continue;

          if (event.type === 'tool_start') {
            setActiveTool(event.tool);
          } else if (event.type === 'tool_end') {
            setActiveTool(null);
          } else if (event.type === 'token') {
            setMessages(prev => {
              const msgs = [...prev];
              const last = { ...msgs[msgs.length - 1] };
              last.content += event.content;
              msgs[msgs.length - 1] = last;
              return msgs;
            });
          } else if (event.type === 'done') {
            setMessages(prev => {
              const msgs = [...prev];
              msgs[msgs.length - 1] = {
                ...msgs[msgs.length - 1],
                toolCalls: event.toolCalls,
                sources: event.sources,
              };
              return msgs;
            });
          }
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Verbindingsfout';
      setMessages(prev => {
        const msgs = [...prev];
        msgs[msgs.length - 1] = { role: 'assistant', content: `Fout: ${msg}` };
        return msgs;
      });
    } finally {
      setLoading(false);
      setActiveTool(null);
    }
  }, [boardId, listId, settings]);

  return { messages, loading, activeTool, send };
}
