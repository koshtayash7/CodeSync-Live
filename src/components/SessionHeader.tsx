'use client';

import React, { useState, useEffect } from 'react';
import { useEditorStore } from '@/lib/store';
import { User } from '@/types';
import { generateSessionId, generateUserColor } from '@/utils/collaboration';
import { nanoid } from 'nanoid';

interface SessionHeaderProps {
  onNewSession?: () => void;
  onShareSession?: () => void;
}

export default function SessionHeader({ onNewSession, onShareSession }: SessionHeaderProps) {
  const {
    session,
    users,
    currentUserId,
    addUser,
    setSession,
  } = useEditorStore();

  const [showSettings, setShowSettings] = useState(false);
  const [userName, setUserName] = useState('');
  const [sessionPassword, setSessionPassword] = useState('');
  const [isPublic, setIsPublic] = useState(true);

  useEffect(() => {
    // Initialize with a random user
    if (!userName) {
      const names = ['Alice', 'Bob', 'Carol', 'Dave', 'Eve', 'Frank', 'Grace', 'Henry'];
      setUserName(names[Math.floor(Math.random() * names.length)]);
    }
  }, []);

  const handleCreateSession = () => {
    const newSession = {
      id: generateSessionId(),
      title: 'New Coding Session',
      language: 'javascript',
      code: '',
      isPublic,
      password: !isPublic ? sessionPassword : undefined,
      hostId: currentUserId,
      users: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      chatMessages: [],
      description: 'Collaborative coding session',
    };

    setSession(newSession);
    
    // Add current user to session
    const currentUser: User = {
      id: currentUserId,
      name: userName,
      color: generateUserColor(),
      joinedAt: new Date(),
    };
    
    addUser(currentUser);
    setShowSettings(false);
    onNewSession?.();
  };

  const handleCopySessionId = () => {
    if (session) {
      navigator.clipboard.writeText(session.id);
      alert('Session ID copied to clipboard!');
    }
  };

  return (
    <header className="bg-gradient-to-r from-slate-800 to-slate-900 border-b border-slate-700">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="text-2xl font-bold text-blue-400">💻 CodeSync Live</div>
            <div className="text-sm text-slate-400">
              Real-Time Collaborative Code Execution Platform
            </div>
          </div>

          <div className="flex items-center gap-3">
            {session && (
              <div className="px-4 py-2 bg-slate-700 rounded flex items-center gap-2">
                <span className="text-sm text-slate-300">Session:</span>
                <code className="font-mono text-sm text-blue-400">{session.id}</code>
                <button
                  onClick={handleCopySessionId}
                  className="ml-2 text-slate-400 hover:text-slate-200"
                  title="Copy session ID"
                >
                  📋
                </button>
              </div>
            )}

            <button
              onClick={() => setShowSettings(!showSettings)}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded font-medium transition-colors"
            >
              ⚙️ Settings
            </button>
          </div>
        </div>

        {showSettings && (
          <div className="bg-slate-700 rounded p-4 space-y-3">
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1">Your Name</label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 text-slate-100 border border-slate-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                placeholder="Enter your name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">Session Privacy</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    checked={isPublic}
                    onChange={() => setIsPublic(true)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-slate-300">Public</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    checked={!isPublic}
                    onChange={() => setIsPublic(false)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-slate-300">Private (Password)</span>
                </label>
              </div>
            </div>

            {!isPublic && (
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-1">Password</label>
                <input
                  type="password"
                  value={sessionPassword}
                  onChange={(e) => setSessionPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 text-slate-100 border border-slate-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  placeholder="Enter session password"
                />
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleCreateSession}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium transition-colors"
              >
                Create Session
              </button>
              <button
                onClick={() => setShowSettings(false)}
                className="flex-1 px-4 py-2 bg-slate-600 hover:bg-slate-500 text-slate-100 rounded font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {session && (
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Collaborators:</span>
              <div className="flex gap-1">
                {users.slice(0, 5).map((user) => (
                  <div
                    key={user.id}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold text-xs"
                    style={{ backgroundColor: user.color }}
                    title={user.name}
                  >
                    {user.name[0]}
                  </div>
                ))}
                {users.length > 5 && (
                  <div className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-600 text-slate-200 font-semibold text-xs">
                    +{users.length - 5}
                  </div>
                )}
              </div>
              <span className="text-slate-400">({users.length} online)</span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={onShareSession}
                className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded text-xs font-medium transition-colors"
              >
                📤 Share
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
