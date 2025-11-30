import { useEffect, useCallback } from 'react';
import { useEditorStore } from '@/lib/store';

export function useAutoSave(intervalSeconds: number = 60) {
  const { code, currentUserId, addSnapshot, snapshots } = useEditorStore();

  useEffect(() => {
    const interval = setInterval(() => {
      if (code.trim()) {
        // Avoid creating snapshots if the code hasn't changed
        if (snapshots.length === 0 || snapshots[snapshots.length - 1].code !== code) {
          const snapshot = {
            id: Math.random().toString(36).substring(7),
            code,
            timestamp: new Date(),
            userId: currentUserId,
            userName: 'System',
            description: 'Auto-save',
            isManual: false,
          };
          addSnapshot(snapshot);
        }
      }
    }, intervalSeconds * 1000);

    return () => clearInterval(interval);
  }, [code, currentUserId, snapshots, addSnapshot, intervalSeconds]);
}

export function useCodeExecution() {
  const { isExecuting, setIsExecuting, setExecutionResult } = useEditorStore();

  const execute = useCallback(
    async (code: string, language: string) => {
      setIsExecuting(true);
      try {
        const response = await fetch('/api/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, language, timeout: 10000 }),
        });

        if (!response.ok) {
          throw new Error('Execution failed');
        }

        const result = await response.json();
        setExecutionResult(result);
        return result;
      } catch (error) {
        const errorResult = {
          success: false,
          stdout: '',
          stderr: error instanceof Error ? error.message : 'Unknown error',
          executionTime: 0,
          memoryUsed: 0,
          timestamp: new Date(),
        };
        setExecutionResult(errorResult);
        return errorResult;
      } finally {
        setIsExecuting(false);
      }
    },
    [setIsExecuting, setExecutionResult]
  );

  return { execute, isExecuting };
}

export function useAIAssistance() {
  const { addAISuggestion, setIsAILoading, isAILoading } = useEditorStore();

  const getSuggestion = useCallback(
    async (code: string, language: string, context?: string) => {
      setIsAILoading(true);
      try {
        const response = await fetch('/api/ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'suggest', code, language, context }),
        });

        if (!response.ok) {
          throw new Error('Failed to get suggestion');
        }

        const suggestion = await response.json();
        addAISuggestion(suggestion);
        return suggestion;
      } catch (error) {
        console.error('AI suggestion error:', error);
        throw error;
      } finally {
        setIsAILoading(false);
      }
    },
    [addAISuggestion, setIsAILoading]
  );

  const reviewCode = useCallback(
    async (code: string, language: string) => {
      setIsAILoading(true);
      try {
        const response = await fetch('/api/ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'review', code, language }),
        });

        if (!response.ok) {
          throw new Error('Failed to review code');
        }

        const reviews = await response.json();
        if (Array.isArray(reviews)) {
          reviews.forEach((review) => addAISuggestion(review));
        } else {
          addAISuggestion(reviews);
        }
        return reviews;
      } catch (error) {
        console.error('Code review error:', error);
        throw error;
      } finally {
        setIsAILoading(false);
      }
    },
    [addAISuggestion, setIsAILoading]
  );

  return { getSuggestion, reviewCode, isAILoading };
}

export function useWebRTCConnection() {
  // In production, implement actual WebRTC with PeerJS
  const connect = useCallback(async (sessionId: string) => {
    console.log(`Connecting to session: ${sessionId}`);
    // TODO: Implement actual WebRTC connection
  }, []);

  const disconnect = useCallback(async () => {
    console.log('Disconnecting from session');
    // TODO: Implement actual WebRTC disconnection
  }, []);

  return { connect, disconnect };
}

export function useSessionPersistence() {
  const { session } = useEditorStore();

  useEffect(() => {
    if (session) {
      localStorage.setItem('codesync-current-session', JSON.stringify(session));
    }
  }, [session]);

  return {
    loadSession: (sessionId: string) => {
      const saved = localStorage.getItem('codesync-current-session');
      return saved ? JSON.parse(saved) : null;
    },
    clearSession: () => {
      localStorage.removeItem('codesync-current-session');
    },
  };
}
