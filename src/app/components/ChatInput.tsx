'use client';
import { useState } from 'react';

type Props = { onSend: (prompt: string) => void; disabled?: boolean };

export default function ChatInput({ onSend, disabled }: Props) {
  const [value, setValue] = useState('');

  const trimmed = value.trim();

  return (
    <form className="chat-input" onSubmit={e => {
      e.preventDefault();
      if (!trimmed) return;
      onSend(trimmed);
      setValue('');
    }}>
      <input
        className="chat-input__field"
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder="Stel een vraag over Scrum…"
        disabled={disabled}
        autoFocus
        data-testid="chat-input"
      />
      <button className="chat-input__button" type="submit" disabled={disabled || !trimmed} aria-label="Verstuur" data-testid="chat-submit">
        ↑
      </button>
    </form>
  );
}
