'use client';

import React, { useState } from 'react';
import { useEditorStore } from '@/lib/store';
import { ExecutionResult } from '@/types';
import { formatExecutionTime, formatMemoryUsage } from '@/utils/execution';

interface ExecutionPanelProps {
  onExecute?: () => void;
}

export default function ExecutionPanel({ onExecute }: ExecutionPanelProps) {
  const {
    isExecuting,
    executionResult,
    executionHistory,
  } = useEditorStore();

  const [showHistory, setShowHistory] = useState(false);

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-700">
      <div className="p-3 border-b border-slate-700 flex-shrink-0">
        <button
          onClick={onExecute}
          disabled={isExecuting}
          className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded font-medium transition-colors"
        >
          {isExecuting ? 'Executing...' : '▶ Execute Code'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {executionResult ? (
          <>
            <div
              className={`rounded border p-4 ${
                executionResult.success
                  ? 'border-green-600 bg-green-900 bg-opacity-10'
                  : 'border-red-600 bg-red-900 bg-opacity-10'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-semibold text-slate-100 text-sm">
                  {executionResult.success ? '✓ Success' : '✗ Error'}
                </span>
                <span className="text-xs text-slate-400">
                  {formatExecutionTime(executionResult.executionTime)}
                </span>
              </div>

              {executionResult.stdout && executionResult.stdout.trim() && (
                <div className="mb-4">
                  <p className="text-xs font-semibold text-green-300 mb-2">📤 Output:</p>
                  <pre className="bg-slate-950 p-3 rounded text-sm text-green-100 overflow-x-auto border border-green-900 max-h-96 whitespace-pre-wrap break-words">
                    {executionResult.stdout}
                  </pre>
                </div>
              )}

              {executionResult.stderr && executionResult.stderr.trim() && (
                <div className="mb-4">
                  <p className="text-xs font-semibold text-red-300 mb-2">❌ Error Output:</p>
                  <pre className="bg-slate-950 p-3 rounded text-sm text-red-300 overflow-x-auto border border-red-900 max-h-96 whitespace-pre-wrap break-words">
                    {executionResult.stderr}
                  </pre>
                </div>
              )}

              {!executionResult.stdout && !executionResult.stderr && (
                <div className="text-xs text-slate-400 italic">
                  Code executed but produced no output
                </div>
              )}

              <div className="flex justify-between text-xs text-slate-400 pt-3 border-t border-slate-700">
                <span>⏱️ {formatExecutionTime(executionResult.executionTime)}</span>
                <span>🕐 {new Date(executionResult.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-400">
            <div className="text-5xl mb-3">▶</div>
            <p className="text-sm">Click Execute to run your code</p>
          </div>
        )}

        {executionHistory.length > 0 && (
          <div className="pt-4 border-t border-slate-700">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="text-sm font-medium text-blue-400 hover:text-blue-300 mb-3"
            >
              {showHistory ? '▼' : '▶'} History ({executionHistory.length})
            </button>

            {showHistory && (
              <div className="space-y-2">
                {executionHistory.slice(-5).map((result, idx) => (
                  <div
                    key={idx}
                    className={`text-xs p-2 rounded cursor-pointer hover:bg-slate-700 transition-colors ${
                      result.success
                        ? 'bg-green-900 bg-opacity-20 text-green-300'
                        : 'bg-red-900 bg-opacity-20 text-red-300'
                    }`}
                  >
                    {result.success ? '✓' : '✗'} {new Date(result.timestamp).toLocaleTimeString()}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="p-3 bg-slate-800 border-t border-slate-700 text-xs text-slate-400 flex-shrink-0 space-y-1">
        <div>🔄 Rate limit: 100 exec/hour</div>
        <div>⏱️ Timeout: 10s</div>
        <div>💾 Memory: 512MB max</div>
      </div>
    </div>
  );
}
