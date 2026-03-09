import React, { useState, useRef, useCallback, useEffect } from 'react';
import MonacoEditor from '@monaco-editor/react';
import useWebSocket from '../hooks/useWebSocket';
import { saveCode } from '../services/codeService';
import { getToken } from '../utils/tokenStorage';

const LANGUAGES = [
  'javascript', 'typescript', 'python', 'java', 'cpp',
  'csharp', 'html', 'css', 'json', 'markdown',
  'sql', 'go', 'rust', 'php',
];

const LANG_EXT = {
  javascript: 'js', typescript: 'ts', python: 'py', java: 'java', cpp: 'cpp',
  csharp: 'cs', html: 'html', css: 'css', json: 'json', markdown: 'md',
  sql: 'sql', go: 'go', rust: 'rs', php: 'php',
};

function getUsername() {
  try {
    const token = getToken();
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload)).sub || 'anonymous';
  } catch {
    return 'anonymous';
  }
}

export default function Editor({ room, showUsers }) {
  const [code, setCode] = useState('// Start coding...\n');
  const [language, setLanguage] = useState('javascript');
  const [lastEditor, setLastEditor] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const isRemoteUpdate = useRef(false);
  const debounceTimer = useRef(null);
  const username = getUsername();

  const onCodeMessage = useCallback((data) => {
    isRemoteUpdate.current = true;
    setCode(data.code || '');
    setLastEditor(data.editedBy || '');
  }, []);

  const onPresenceMessage = useCallback(() => {}, []);

  const onLanguageMessage = useCallback((data) => {
    if (data.changedBy !== username) {
      setLanguage(data.language);
    }
  }, [username]);

  const { sendCode, sendLanguage, connected, users } = useWebSocket(
    room.id,
    onCodeMessage,
    onPresenceMessage,
    onLanguageMessage
  );

  const handleEditorChange = (value) => {
    if (isRemoteUpdate.current) {
      isRemoteUpdate.current = false;
      return;
    }
    setCode(value || '');
    setLastEditor(username);

    sendCode({ roomId: String(room.id), code: value || '', editedBy: username });

    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      saveCode(room.id, value || '', username).catch(() => {});
    }, 1000);
  };

  const handleLanguageChange = (e) => {
    const lang = e.target.value;
    setLanguage(lang);
    sendLanguage(lang, username);
  };

  const handleSave = () => {
    setSaving(true);
    const ext = LANG_EXT[language] || 'txt';
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `code-room-${room.id}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);

  return (
    <div className="editor-container">
      {showUsers && (
        <div className="users-panel">
          <div className="users-panel-header">
            Online — {users.length}
          </div>
          {users.length === 0 ? (
            <p className="no-users">No users connected</p>
          ) : (
            <ul className="users-list">
              {users.map((u) => (
                <li key={u} className="user-item">
                  <div className="user-avatar">{u.charAt(0).toUpperCase()}</div>
                  <span className="user-name">{u}</span>
                  <span className="user-status-dot" />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <div className="editor-main">
        <div className="editor-toolbar">
          <div className="toolbar-left">
            <span className={`status-dot ${connected ? 'connected' : 'connecting'}`} />
            <span className="last-edit">
              {lastEditor ? `Last edit: ${lastEditor}` : 'No edits yet'}
            </span>
          </div>
          <div className="toolbar-right">
            <button className="btn btn-sm btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? (
                <span className="spinner-small" />
              ) : saved ? (
                '✓ Saved!'
              ) : (
                'Save'
              )}
            </button>
            <select value={language} onChange={handleLanguageChange} className="lang-select">
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
        </div>
        <MonacoEditor
          height="calc(100vh - 120px)"
          language={language}
          value={code}
          onChange={handleEditorChange}
          theme="vs-dark"
          options={{
            fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
            fontSize: 14,
            minimap: { enabled: true },
            lineNumbers: 'on',
            wordWrap: 'on',
            tabSize: 2,
            smoothScrolling: true,
            bracketPairColorization: { enabled: true },
            scrollBeyondLastLine: false,
          }}
        />
        <div className="status-bar">
          <div className="status-bar-left">
            <span>Room: {room.id}</span>
            <span>{users.length} users online</span>
          </div>
          <div className="status-bar-right">
            <span>{language}</span>
            <span>UTF-8</span>
          </div>
        </div>
      </div>
    </div>
  );
}
