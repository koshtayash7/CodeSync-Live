import { Snapshot } from "@/types";
import { nanoid } from "nanoid";

// CRDT (Conflict-free Replicated Data Type) operations for real-time sync
export interface CRDTOperation {
  id: string;
  userId: string;
  timestamp: number;
  operation: "insert" | "delete";
  position: number;
  content: string;
  version: number;
}

export class CRDTManager {
  private operations: CRDTOperation[] = [];
  private version = 0;

  addOperation(userId: string, op: "insert" | "delete", position: number, content: string): CRDTOperation {
    const operation: CRDTOperation = {
      id: nanoid(),
      userId,
      timestamp: Date.now(),
      operation: op,
      position,
      content,
      version: this.version++,
    };
    this.operations.push(operation);
    return operation;
  }

  applyOperation(text: string, op: CRDTOperation): string {
    if (op.operation === "insert") {
      return text.slice(0, op.position) + op.content + text.slice(op.position);
    } else {
      return text.slice(0, op.position) + text.slice(op.position + op.content.length);
    }
  }

  getOperations(fromVersion: number = 0): CRDTOperation[] {
    return this.operations.filter((op) => op.version >= fromVersion);
  }

  clearOperations(): void {
    this.operations = [];
    this.version = 0;
  }
}

// Version control and snapshots
export function createSnapshot(
  code: string,
  userId: string,
  userName: string,
  description?: string,
  isManual: boolean = false
): Snapshot {
  return {
    id: nanoid(),
    code,
    timestamp: new Date(),
    userId,
    userName,
    description,
    isManual,
  };
}

export function calculateDiff(oldCode: string, newCode: string): Array<{ type: string; line: string }> {
  const oldLines = oldCode.split("\n");
  const newLines = newCode.split("\n");
  const diffs: Array<{ type: string; line: string }> = [];

  const maxLen = Math.max(oldLines.length, newLines.length);

  for (let i = 0; i < maxLen; i++) {
    const oldLine = oldLines[i] || "";
    const newLine = newLines[i] || "";

    if (oldLine === newLine) {
      diffs.push({ type: "context", line: oldLine });
    } else {
      if (oldLine) diffs.push({ type: "remove", line: oldLine });
      if (newLine) diffs.push({ type: "add", line: newLine });
    }
  }

  return diffs;
}

// Utility for managing concurrent edits
export function mergeConflicts(
  baseCode: string,
  version1: string,
  version2: string
): { merged: string; conflicts: Array<{ startLine: number; endLine: number }> } {
  // Simple 3-way merge simulation
  // In production, use a proper merge algorithm

  const conflicts: Array<{ startLine: number; endLine: number }> = [];

  // If versions are different, mark as conflict
  if (version1 !== version2) {
    conflicts.push({
      startLine: 0,
      endLine: Math.max(version1.split("\n").length, version2.split("\n").length),
    });
  }

  // Return version1 as merged (user can manually resolve)
  return {
    merged: version1,
    conflicts,
  };
}

export function generateSessionId(): string {
  // Generate a short, memorable session ID
  const adjectives = ["swift", "bright", "rapid", "clever", "smart"];
  const nouns = ["coder", "hacker", "editor", "dev", "ninja"];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const num = Math.floor(Math.random() * 1000);
  return `${adj}-${noun}-${num}`;
}

export function generateUserColor(): string {
  const colors = [
    "#FF6B6B",
    "#4ECDC4",
    "#45B7D1",
    "#FFA07A",
    "#98D8C8",
    "#F7DC6F",
    "#BB8FCE",
    "#85C1E2",
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

// Rate limiting for executions
export class RateLimiter {
  private executions: number[] = [];
  private readonly maxExecutions: number;
  private readonly windowMs: number;

  constructor(maxExecutions: number = 100, windowMs: number = 3600000) {
    // 100 executions per hour default
    this.maxExecutions = maxExecutions;
    this.windowMs = windowMs;
  }

  canExecute(): boolean {
    const now = Date.now();
    // Remove old executions
    this.executions = this.executions.filter((time) => now - time < this.windowMs);

    if (this.executions.length < this.maxExecutions) {
      this.executions.push(now);
      return true;
    }
    return false;
  }

  getRemaining(): number {
    const now = Date.now();
    this.executions = this.executions.filter((time) => now - time < this.windowMs);
    return Math.max(0, this.maxExecutions - this.executions.length);
  }

  reset(): void {
    this.executions = [];
  }
}
