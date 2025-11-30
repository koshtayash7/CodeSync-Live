'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useEditorStore } from '@/lib/store';
import { ChatMessage } from '@/types';
import { nanoid } from 'nanoid';

export default function ChatPanel() {
  const {
    chatMessages,
    addChatMessage,
    currentUserId,
    users,
  } = useEditorStore();

  const [message, setMessage] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentUser = users.find((u) => u.id === currentUserId);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const handleSend = () => {
    if (!message.trim() && !codeSnippet.trim()) return;

    const chatMessage: ChatMessage = {
      id: nanoid(),
      userId: currentUserId,
      userName: currentUser?.name || 'Anonymous',
      content: message,
      codeSnippet: codeSnippet || undefined,
      timestamp: new Date(),
      userColor: currentUser?.color || '#666',
    };

    addChatMessage(chatMessage);
    setMessage('');
    setCodeSnippet('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-700">
      <div className="p-4 border-b border-slate-700">
        <h3 className="font-semibold text-slate-100">Chat</h3>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {chatMessages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-400">
            <p className="text-sm">No messages yet. Start collaborating!</p>
          </div>
        ) : (
          <>
            {chatMessages.map((msg) => (
              <div key={msg.id} className="flex gap-2">
                <div
                  className="w-8 h-8 rounded flex items-center justify-center text-white font-semibold flex-shrink-0"
                  style={{ backgroundColor: msg.userColor }}
                >
                  {msg.userName[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-slate-200">{msg.userName}</span>
                    <span className="text-xs text-slate-500">{msg.timestamp.toLocaleTimeString()}</span>
                  </div>
                  <p className="text-sm text-slate-300 break-words">{msg.content}</p>
                  {msg.codeSnippet && (
                    <pre className="mt-2 bg-slate-800 p-2 rounded text-xs text-slate-200 overflow-x-auto">
                      {msg.codeSnippet}
                    </pre>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <div className="p-4 border-t border-slate-700 space-y-2">
        {codeSnippet && (
          <div className="relative bg-slate-800 p-2 rounded text-xs">
            <button
              onClick={() => setCodeSnippet('')}
              className="absolute top-1 right-1 text-slate-400 hover:text-slate-200"
            >
              ✕
            </button>
            <p className="text-slate-400 mb-1">Code snippet:</p>
            <pre className="text-slate-300 overflow-x-auto pr-6">{codeSnippet.slice(0, 100)}</pre>
          </div>
        )}
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type a message... (Shift+Enter for new line)"
          className="w-full px-3 py-2 bg-slate-800 text-slate-100 border border-slate-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
          rows={3}
        />
        <div className="flex gap-2">
          <button
            onClick={() => {
              const selectedCode = window.getSelection()?.toString() || '';
              if (selectedCode) {
                setCodeSnippet(selectedCode);
              }
            }}
            className="flex-1 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-100 rounded text-sm font-medium transition-colors"
          >
            Add Code
          </button>
          <button
            onClick={handleSend}
            disabled={!message.trim() && !codeSnippet.trim()}
            className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded text-sm font-medium transition-colors"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
