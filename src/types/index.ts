export interface User {
  id: string;
  name: string;
  color: string;
  cursorPosition?: { line: number; column: number };
  isTyping?: boolean;
  joinedAt: Date;
}

export interface Session {
  id: string;
  title: string;
  language: string;
  code: string;
  description?: string;
  isPublic: boolean;
  password?: string;
  hostId: string;
  users: User[];
  createdAt: Date;
  updatedAt: Date;
  chatMessages: ChatMessage[];
}

export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  content: string;
  codeSnippet?: string;
  timestamp: Date;
  userColor: string;
}

export interface ExecutionResult {
  success: boolean;
  stdout: string;
  stderr: string;
  executionTime: number;
  memoryUsed: number;
  timestamp: Date;
  exitCode?: number;
}

export interface Snapshot {
  id: string;
  code: string;
  timestamp: Date;
  userId: string;
  userName: string;
  description?: string;
  isManual: boolean;
}

export interface AISuggestion {
  id: string;
  type: "suggestion" | "review" | "fix" | "explanation";
  content: string;
  codeBlock?: string;
  timestamp: Date;
  accepted?: boolean;
  context?: string;
}

export interface DiffResult {
  oldCode: string;
  newCode: string;
  changes: DiffLine[];
}

export interface DiffLine {
  type: "add" | "remove" | "context";
  content: string;
  lineNumber?: number;
}

export interface ExecutionConfig {
  language: string;
  code: string;
  stdin?: string;
  timeout?: number;
  memoryLimit?: number;
}

export interface VersionHistory {
  snapshots: Snapshot[];
  currentIndex: number;
}

export interface SessionSettings {
  autoSave: boolean;
  autoSaveInterval: number;
  snapshotInterval: number;
  maxSnapshots: number;
  enableAI: boolean;
  enableChat: boolean;
  enableVoice: boolean;
  maxUsers: number;
}
