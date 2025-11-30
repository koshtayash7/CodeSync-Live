'use client';

import React, { useState } from 'react';
import { useEditorStore } from '@/lib/store';
import { aiService } from '@/utils/ai';

export default function AIAssistantPanel() {
  const {
    code,
    language,
    aiSuggestions,
    addAISuggestion,
    setIsAILoading,
    isAILoading,
    clearAISuggestions,
  } = useEditorStore();

  const [selectedReviewType, setSelectedReviewType] = useState<'suggestion' | 'review' | 'test' | 'explain'>('suggestion');

  const handleGetSuggestion = async () => {
    if (!code.trim()) return;
    
    setIsAILoading(true);
    try {
      const suggestion = await aiService.getSuggestions(code, language);
      addAISuggestion(suggestion);
    } catch (error) {
      console.error('Failed to get suggestion:', error);
    } finally {
      setIsAILoading(false);
    }
  };

  const handleCodeReview = async () => {
    if (!code.trim()) return;

    setIsAILoading(true);
    try {
      const reviews = await aiService.reviewCode(code, language);
      reviews.forEach((review) => addAISuggestion(review));
    } catch (error) {
      console.error('Failed to review code:', error);
    } finally {
      setIsAILoading(false);
    }
  };

  const handleGenerateTests = async () => {
    if (!code.trim()) return;

    setIsAILoading(true);
    try {
      const tests = await aiService.generateTests(code, language);
      addAISuggestion(tests);
    } catch (error) {
      console.error('Failed to generate tests:', error);
    } finally {
      setIsAILoading(false);
    }
  };

  const handleExplainCode = async () => {
    if (!code.trim()) return;

    setIsAILoading(true);
    try {
      const explanation = await aiService.explainCode(code, language);
      addAISuggestion(explanation);
    } catch (error) {
      console.error('Failed to explain code:', error);
    } finally {
      setIsAILoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-700">
      <div className="p-4 border-b border-slate-700">
        <h3 className="font-semibold text-slate-100 mb-3">🤖 AI Assistant</h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleGetSuggestion}
            disabled={isAILoading || !code.trim()}
            className="px-2 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded text-xs font-medium transition-colors"
          >
            {isAILoading ? '⌛' : '💡'} Suggest
          </button>
          <button
            onClick={handleCodeReview}
            disabled={isAILoading || !code.trim()}
            className="px-2 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white rounded text-xs font-medium transition-colors"
          >
            {isAILoading ? '⌛' : '📋'} Review
          </button>
          <button
            onClick={handleExplainCode}
            disabled={isAILoading || !code.trim()}
            className="px-2 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white rounded text-xs font-medium transition-colors"
          >
            {isAILoading ? '⌛' : '📖'} Explain
          </button>
          <button
            onClick={handleGenerateTests}
            disabled={isAILoading || !code.trim()}
            className="px-2 py-2 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-600 text-white rounded text-xs font-medium transition-colors"
          >
            {isAILoading ? '⌛' : '🧪'} Tests
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {aiSuggestions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400">
            <div className="text-3xl mb-2">🤖</div>
            <p className="text-sm text-center">Get AI suggestions to improve your code</p>
          </div>
        ) : (
          <>
            {aiSuggestions.map((suggestion) => (
              <div
                key={suggestion.id}
                className="bg-blue-900 bg-opacity-20 border border-blue-600 border-opacity-30 rounded p-3"
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="text-xs font-semibold text-blue-300 uppercase">
                    {suggestion.type === 'suggestion' && '💡 Suggestion'}
                    {suggestion.type === 'review' && '📋 Review'}
                    {suggestion.type === 'fix' && '🔧 Fix'}
                    {suggestion.type === 'explanation' && '📖 Explanation'}
                  </span>
                </div>
                <p className="text-sm text-slate-200 mb-2">{suggestion.content}</p>
                {suggestion.codeBlock && (
                  <pre className="bg-slate-800 p-2 rounded text-xs text-slate-300 overflow-x-auto max-h-24">
                    {suggestion.codeBlock}
                  </pre>
                )}
              </div>
            ))}
          </>
        )}
      </div>

      {aiSuggestions.length > 0 && (
        <div className="p-3 border-t border-slate-700">
          <button
            onClick={clearAISuggestions}
            className="w-full px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded text-sm font-medium transition-colors"
          >
            Clear All
          </button>
        </div>
      )}
    </div>
  );
}
