'use client';
import { useEffect, useRef, useState } from 'react';
import ChatInput from './components/ChatInput';
import ChatMessage from './components/ChatMessage';
import Scruncle from './components/Scruncle';
import { useChat } from './hooks/useChat';
import type { StorySettings } from './lib/api';
import { postDocument } from './lib/api';

const PLANKA_URL = 'http://localhost:3333';
const CHAT_WIDTH_DEFAULT = 380;
const CHAT_WIDTH_MIN = 280;
const CHAT_WIDTH_MAX = 600;
const SETTINGS_KEY = 'storySettings';

type PlankaList = { id: string; name: string };

type UploadStatus = 'idle' | 'uploading' | 'ok' | 'error';

export default function Home() {
  const [boardId, setBoardId] = useState('');
  const [listId, setListId] = useState('');
  const [lists, setLists] = useState<PlankaList[]>([]);
  const [settings, setSettings] = useState<StorySettings>({
    requireAcceptanceCriteria: false,
    requireDescription: false,
    requireDueDate: false,
    autoAssign: false,
  });
  const [chatWidth, setChatWidth] = useState(CHAT_WIDTH_DEFAULT);
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>('idle');
  const [uploadFilename, setUploadFilename] = useState('');

  const bottomRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const { messages, loading, activeTool, send } = useChat({ boardId, listId, settings });

  useEffect(() => {
    const savedBoard = localStorage.getItem('plankaBoardId') ?? '';
    const savedList = localStorage.getItem('plankaListId') ?? '';

    setBoardId(savedBoard);
    setListId(savedList);
    try {
      setSettings(s => ({ ...s, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') }));
    } catch {}

    fetch('/api/planka/config')
      .then(r => r.json())
      .then(data => {
        if (data.error) return;
        setLists(data.lists ?? []);

        if (!savedBoard && data.boardId) {
          setBoardId(data.boardId);
          localStorage.setItem('plankaBoardId', data.boardId);
        }

        const listExists = data.lists?.some((l: PlankaList) => l.id === savedList);
        if ((!savedList || !listExists) && data.lists?.[0]?.id) {
          setListId(data.lists[0].id);
          localStorage.setItem('plankaListId', data.lists[0].id);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    function onMove(e: MouseEvent) {
      if (!dragging.current) return;
      const next = window.innerWidth - e.clientX;
      setChatWidth(Math.max(CHAT_WIDTH_MIN, Math.min(CHAT_WIDTH_MAX, next)));
    }

    function onUp() {
      dragging.current = false;
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  function saveBoardId(v: string) {
    setBoardId(v);
    localStorage.setItem('plankaBoardId', v);
  }

  function saveListId(v: string) {
    setListId(v);
    localStorage.setItem('plankaListId', v);
  }

  function toggleSetting(key: keyof StorySettings) {
    setSettings(prev => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      return next;
    });
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadFilename(file.name);
    setUploadStatus('uploading');

    try {
      const content = await file.text();
      const res = await postDocument({ boardId: boardId || undefined, source: file.name, content });
      setUploadStatus(res.ok ? 'ok' : 'error');
    } catch {
      setUploadStatus('error');
    }
  }

  const toggles: { key: keyof StorySettings; label: string }[] = [
    { key: 'requireDescription',        label: 'Beschrijving verplicht' },
    { key: 'requireAcceptanceCriteria', label: 'Acceptatiecriteria verplicht' },
    { key: 'requireDueDate',            label: 'Deadline verplicht' },
    { key: 'autoAssign',                label: 'Auto-toewijzen' },
  ];

  const uploadBtnClass = `doc-upload__btn${
    !boardId || uploadStatus === 'uploading' ? ' doc-upload__btn--disabled' : ''
  }`;

  return (
    <div className="workspace">
      <div className="workspace__body">
        <iframe
          className="workspace__board"
          src={PLANKA_URL}
          title="Planka Scrum Board"
        />
        <div
          className="workspace__divider"
          onMouseDown={() => { dragging.current = true; }}
        />

        <aside className="workspace__sidebar" style={{ width: chatWidth }}>
          <div className="workspace__sidebar-header">
            <Scruncle size={26} />
            Scruncle
          </div>

          <details className="config-panel">
            <summary className="config-panel__summary" data-testid="config-summary">
              <span className={`config-panel__dot config-panel__dot--${listId ? 'on' : 'off'}`} />
              Planka
              <span className={`config-panel__conn config-panel__conn--${listId ? 'on' : 'off'}`}>
                {listId ? 'verbonden' : 'niet verbonden'}
              </span>
            </summary>
            <div className="config-panel__fields">
              <label className="config-panel__label">
                Board ID
                <input
                  className="config-panel__input"
                  value={boardId}
                  onChange={e => saveBoardId(e.target.value)}
                  placeholder="automatisch ingevuld…"
                  data-testid="board-id-input"
                />
              </label>
            </div>
          </details>

          <div className="doc-upload">
            <div className="doc-upload__grid">
              <div className="doc-upload__cell">
                <span className="doc-upload__label">Kolom</span>
                {lists.length > 0 ? (
                  <select
                    className="doc-upload__select"
                    value={listId}
                    onChange={e => saveListId(e.target.value)}
                    data-testid="list-select"
                  >
                    {lists.map(l => (
                      <option key={l.id} value={l.id}>{l.name}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    className="doc-upload__select"
                    value={listId}
                    onChange={e => saveListId(e.target.value)}
                    placeholder="automatisch…"
                    data-testid="list-id-input"
                  />
                )}
              </div>

              <div className="doc-upload__cell">
                <span className="doc-upload__label">Productdocumentatie</span>
                <div className="doc-upload__row">
                  <label className={uploadBtnClass} htmlFor="doc-upload-input">
                    {uploadStatus === 'uploading' ? 'Bezig…' : 'Kies bestand'}
                  </label>
                  <input
                    id="doc-upload-input"
                    type="file"
                    accept=".txt"
                    className="doc-upload__input"
                    onChange={handleFile}
                    disabled={!boardId || uploadStatus === 'uploading'}
                    data-testid="document-upload-input"
                  />
                  {uploadFilename && (
                    <span className="doc-upload__filename">{uploadFilename}</span>
                  )}
                  {uploadStatus !== 'idle' && uploadStatus !== 'uploading' && (
                    <span className={`doc-upload__status doc-upload__status--${uploadStatus}`}>
                      {uploadStatus === 'ok' ? '✓' : '✗'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="story-settings">
            <span className="story-settings__label">Story-vereisten</span>
            <div className="story-settings__toggles">
              {toggles.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  role="switch"
                  aria-checked={settings[key]}
                  className={`story-settings__chip${settings[key] ? ' story-settings__chip--on' : ''}`}
                  onClick={() => toggleSetting(key)}
                  data-testid={`toggle-${key}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="workspace__messages" data-testid="messages">
            {messages.length === 0 && (
              <p className="workspace__messages-empty">
                Stel een vraag over je sprint, taken of team.
              </p>
            )}
            {messages.map((msg, i) => (
              <ChatMessage key={i} message={msg} />
            ))}
            {loading && (
              <div className="tool-progress" data-testid="loading-indicator">
                <span className="tool-progress__bar" />
                <span className="tool-progress__label">
                  {activeTool ? activeTool.replace(/_/g, ' ') : 'denkt na…'}
                </span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="workspace__input-area">
            <ChatInput onSend={send} disabled={loading || !listId} />
            {!listId && !loading && (
              <p className="workspace__input-hint">
                Open de instellingen hierboven om Planka te koppelen
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
