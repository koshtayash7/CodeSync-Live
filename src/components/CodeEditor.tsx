'use client';

import React, { useCallback, useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { useEditorStore } from '@/lib/store';
import { validateCode, getLanguageName } from '@/utils/execution';

interface CodeEditorProps {
  onCodeChange?: (code: string) => void;
}

export default function CodeEditor({ onCodeChange }: CodeEditorProps) {
  const {
    code,
    language,
    setCode,
    setLanguage,
    users,
    setCursorPosition,
  } = useEditorStore();

  const editorRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);

  const handleEditorMount = useCallback((editor: any, monaco: any) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
  }, []);

  const handleEditorChange = useCallback(
    (value: string | undefined) => {
      if (value !== undefined) {
        setCode(value);
        onCodeChange?.(value);

        // Validate code
        const errors = validateCode(value, language);
        if (errors.length > 0) {
          console.warn('Code validation errors:', errors);
        }
      }
    },
    [setCode, language, onCodeChange]
  );

  const handleEditorCursorChange = useCallback(
    (event: any) => {
      if (event?.position) {
        setCursorPosition({
          line: event.position.lineNumber,
          column: event.position.column,
        });
      }
    },
    [setCursorPosition]
  );

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.onDidChangeCursorPosition(handleEditorCursorChange);
    }
  }, [handleEditorCursorChange]);

  const userColors = users.reduce(
    (acc, user) => {
      acc[user.id] = user.color;
      return acc;
    },
    {} as Record<string, string>
  );

  return (
    <div className="flex flex-col h-full bg-slate-900">
      <div className="flex items-center justify-between p-4 border-b border-slate-700">
        <h2 className="text-lg font-semibold text-slate-100">Code Editor</h2>
        <div className="flex gap-2">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="px-3 py-2 bg-slate-800 text-slate-100 rounded border border-slate-600 hover:border-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="typescript">TypeScript</option>
            <option value="cpp">C++</option>
            <option value="java">Java</option>
            <option value="rust">Rust</option>
            <option value="go">Go</option>
            <option value="c">C</option>
          </select>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <Editor
          height="100%"
          language={language}
          value={code}
          onChange={handleEditorChange}
          onMount={handleEditorMount}
          theme="vs-dark"
          options={{
            minimap: { enabled: true },
            fontSize: 14,
            fontFamily: 'Fira Code, Courier New, monospace',
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            insertSpaces: true,
            wordWrap: 'on',
            formatOnPaste: true,
            formatOnType: true,
            suggestOnTriggerCharacters: true,
            quickSuggestions: {
              other: true,
              comments: false,
              strings: false,
            },
          }}
        />
      </div>

      <div className="p-3 bg-slate-800 border-t border-slate-700 text-xs text-slate-400">
        <div className="flex justify-between items-center">
          <span>Language: {getLanguageName(language)}</span>
          <span>{code.split('\n').length} lines</span>
          <div className="flex gap-2">
            {users.slice(0, 3).map((user) => (
              <div
                key={user.id}
                className="px-2 py-1 rounded text-xs font-medium text-white"
                style={{ backgroundColor: user.color }}
                title={user.name}
              >
                {user.name[0]}
              </div>
            ))}
            {users.length > 3 && (
              <div className="px-2 py-1 rounded text-xs font-medium bg-slate-700 text-slate-200">
                +{users.length - 3}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
