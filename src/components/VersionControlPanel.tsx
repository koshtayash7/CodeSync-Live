'use client';

import React, { useState } from 'react';
import { useEditorStore } from '@/lib/store';
import { createSnapshot, calculateDiff } from '@/utils/collaboration';

export default function VersionControlPanel() {
  const {
    code,
    currentUserId,
    snapshots,
    currentSnapshotIndex,
    addSnapshot,
    restoreSnapshot,
  } = useEditorStore();

  const [showDiff, setShowDiff] = useState(false);
  const [selectedSnapshotIndex, setSelectedSnapshotIndex] = useState<number | null>(null);

  const handleCreateSnapshot = (isManual: boolean = true) => {
    const snapshot = createSnapshot(
      code,
      currentUserId,
      'Current User',
      isManual ? 'Manual Checkpoint' : undefined,
      isManual
    );
    addSnapshot(snapshot);
  };

  const handleRestoreSnapshot = (index: number) => {
    restoreSnapshot(index);
    setSelectedSnapshotIndex(null);
  };

  const getCurrentDiff = () => {
    if (selectedSnapshotIndex !== null && snapshots[selectedSnapshotIndex]) {
      return calculateDiff(snapshots[selectedSnapshotIndex].code, code);
    }
    return [];
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-700">
      <div className="p-4 border-b border-slate-700">
        <h3 className="font-semibold text-slate-100 mb-3">📸 Version Control</h3>
        <button
          onClick={() => handleCreateSnapshot(true)}
          className="w-full px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded text-sm font-medium transition-colors"
        >
          ✓ Create Checkpoint
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {snapshots.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400">
            <div className="text-3xl mb-2">📸</div>
            <p className="text-sm text-center">No snapshots yet. Create one to save your progress!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {snapshots.map((snapshot, index) => (
              <div
                key={snapshot.id}
                className={`p-3 rounded border cursor-pointer transition-colors ${
                  currentSnapshotIndex === index
                    ? 'border-blue-500 bg-blue-900 bg-opacity-20'
                    : 'border-slate-600 bg-slate-800 hover:border-slate-500'
                }`}
              >
                <div
                  onClick={() => setSelectedSnapshotIndex(selectedSnapshotIndex === index ? null : index)}
                  className="mb-2"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-100">
                        {snapshot.description || `Snapshot ${index + 1}`}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {snapshot.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                    <span className="text-xs bg-slate-700 px-2 py-1 rounded text-slate-300">
                      {snapshot.code.split('\n').length} lines
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleRestoreSnapshot(index)}
                    className="flex-1 px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium transition-colors"
                  >
                    Restore
                  </button>
                  <button
                    onClick={() => setShowDiff(!showDiff)}
                    className="flex-1 px-2 py-1 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded text-xs font-medium transition-colors"
                  >
                    Diff
                  </button>
                </div>

                {showDiff && selectedSnapshotIndex === index && (
                  <div className="mt-3 pt-3 border-t border-slate-600 max-h-40 overflow-y-auto">
                    {getCurrentDiff().map((line, idx) => (
                      <div
                        key={idx}
                        className={`text-xs font-mono p-1 ${
                          line.type === 'add'
                            ? 'bg-green-900 bg-opacity-30 text-green-300'
                            : line.type === 'remove'
                            ? 'bg-red-900 bg-opacity-30 text-red-300'
                            : 'text-slate-400'
                        }`}
                      >
                        {line.type === 'add' && '+ '}
                        {line.type === 'remove' && '- '}
                        {line.line.slice(0, 50)}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-3 bg-slate-800 border-t border-slate-700 text-xs text-slate-400">
        <p>Auto-snapshot every 60 seconds</p>
        <p>Max {snapshots.length}/30 snapshots</p>
      </div>
    </div>
  );
}
