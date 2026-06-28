import { Message } from '../hooks/useChat';
import ToolCallList from './ToolCallList';
import SourceList from './SourceList';
import Scruncle from './Scruncle';

export default function ChatMessage({ message }: { message: Message }) {
  const isAssistant = message.role === 'assistant';

  return (
    <div className={`chat-message chat-message--${message.role}`}>
      {isAssistant && (
        <div className="chat-message__avatar">
          <Scruncle size={24} />
          <span className="chat-message__name">Scruncle</span>
        </div>
      )}
      <p className="chat-message__content">{message.content}</p>
      {message.toolCalls && message.toolCalls.length > 0 && (
        <ToolCallList toolCalls={message.toolCalls} />
      )}
      {message.sources && message.sources.length > 0 && (
        <SourceList sources={message.sources} />
      )}
    </div>
  );
}
