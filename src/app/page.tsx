'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useEditorStore } from '@/lib/store';
import SessionHeader from '@/components/SessionHeader';
import CodeEditor from '@/components/CodeEditor';
import ExecutionPanel from '@/components/ExecutionPanel';
import ChatPanel from '@/components/ChatPanel';
import AIAssistantPanel from '@/components/AIAssistantPanel';
import VersionControlPanel from '@/components/VersionControlPanel';
import { executeCode, executeCodeAsync } from '@/utils/execution';
import { createSnapshot } from '@/utils/collaboration';

export default function Home() {
  const {
    code,
    language,
    currentUserId,
    setExecutionResult,
    setIsExecuting,
    addSnapshot,
  } = useEditorStore();

  const [sidebarTab, setSidebarTab] = useState<'chat' | 'ai' | 'version'>('chat');
  const [autoSaveCounter, setAutoSaveCounter] = useState(0);

  // Auto-save every 60 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (code.trim()) {
        const snapshot = createSnapshot(
          code,
          currentUserId,
          'Auto-save',
          undefined,
          false
        );
        addSnapshot(snapshot);
        setAutoSaveCounter((prev) => prev + 1);
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [code, currentUserId, addSnapshot]);

  const handleExecuteCode = useCallback(async () => {
    if (!code.trim()) {
      alert('Please write some code first!');
      return;
    }

    setIsExecuting(true);
    try {
      const result = await executeCodeAsync({
        language,
        code,
        timeout: 10000,
        memoryLimit: 512 * 1024 * 1024,
      });

      setExecutionResult(result);

      // Auto-save after successful execution
      const snapshot = createSnapshot(
        code,
        currentUserId,
        'Auto-save (After Execution)',
        undefined,
        false
      );
      addSnapshot(snapshot);
    } catch (error) {
      console.error('Execution error:', error);
      setExecutionResult({
        success: false,
        stdout: '',
        stderr: error instanceof Error ? error.message : 'Unknown error',
        executionTime: 0,
        memoryUsed: 0,
        timestamp: new Date(),
      });
    } finally {
      setIsExecuting(false);
    }
  }, [code, language, setIsExecuting, setExecutionResult, currentUserId, addSnapshot]);

  const handleShareSession = () => {
    const sessionUrl = `${window.location.origin}?session=${useEditorStore.getState().session?.id}`;
    navigator.clipboard.writeText(sessionUrl);
    alert('Session URL copied to clipboard!');
  };

  return (
    <div className="flex flex-col h-screen bg-slate-900">
      <SessionHeader onShareSession={handleShareSession} />

      <div className="flex flex-1 gap-0">
        {/* Main Editor Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-hidden">
            <CodeEditor onCodeChange={() => {}} />
          </div>
          
          <div className="h-48 flex gap-0 border-t border-slate-700 overflow-hidden">
            {/* Execution Panel */}
            <div className="flex-1 overflow-y-auto">
              <ExecutionPanel onExecute={handleExecuteCode} />
            </div>

            {/* Divider */}
            <div className="w-px bg-slate-700" />

            {/* Sidebar Tabs */}
            <div className="w-80 flex flex-col overflow-hidden">
              <div className="flex border-b border-slate-700">
                <button
                  onClick={() => setSidebarTab('chat')}
                  className={`flex-1 py-2 px-3 font-medium text-sm transition-colors ${
                    sidebarTab === 'chat'
                      ? 'bg-slate-800 text-blue-400 border-b-2 border-blue-500'
                      : 'text-slate-400 hover:text-slate-300'
                  }`}
                >
                  💬 Chat
                </button>
                <button
                  onClick={() => setSidebarTab('ai')}
                  className={`flex-1 py-2 px-3 font-medium text-sm transition-colors ${
                    sidebarTab === 'ai'
                      ? 'bg-slate-800 text-blue-400 border-b-2 border-blue-500'
                      : 'text-slate-400 hover:text-slate-300'
                  }`}
                >
                  🤖 AI
                </button>
                <button
                  onClick={() => setSidebarTab('version')}
                  className={`flex-1 py-2 px-3 font-medium text-sm transition-colors ${
                    sidebarTab === 'version'
                      ? 'bg-slate-800 text-blue-400 border-b-2 border-blue-500'
                      : 'text-slate-400 hover:text-slate-300'
                  }`}
                >
                  📸 Version
                </button>
              </div>

              <div className="flex-1 overflow-y-auto">
                {sidebarTab === 'chat' && <ChatPanel />}
                {sidebarTab === 'ai' && <AIAssistantPanel />}
                {sidebarTab === 'version' && <VersionControlPanel />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
