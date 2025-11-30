import { create } from "zustand";
import { Session, User, ChatMessage, Snapshot, ExecutionResult, AISuggestion } from "@/types";
import { nanoid } from "nanoid";

interface EditorStore {
  // Session state
  session: Session | null;
  users: User[];
  currentUserId: string;

  // Editor state
  code: string;
  language: string;
  selectedLanguage: string;
  cursorPosition: { line: number; column: number };

  // Execution state
  isExecuting: boolean;
  executionResult: ExecutionResult | null;
  executionHistory: ExecutionResult[];

  // Chat state
  chatMessages: ChatMessage[];
  isChatOpen: boolean;

  // Version control
  snapshots: Snapshot[];
  currentSnapshotIndex: number;

  // AI state
  aiSuggestions: AISuggestion[];
  isAILoading: boolean;
  aiChatOpen: boolean;

  // UI state
  sidebarOpen: boolean;
  theme: "dark" | "light";
  userPresence: Map<string, User>;

  // Actions
  setSession: (session: Session) => void;
  addUser: (user: User) => void;
  removeUser: (userId: string) => void;
  setCode: (code: string) => void;
  setLanguage: (language: string) => void;
  setCursorPosition: (position: { line: number; column: number }) => void;
  updateUserCursor: (userId: string, position: { line: number; column: number }) => void;

  // Execution actions
  setIsExecuting: (isExecuting: boolean) => void;
  setExecutionResult: (result: ExecutionResult) => void;
  addExecutionToHistory: (result: ExecutionResult) => void;

  // Chat actions
  addChatMessage: (message: ChatMessage) => void;
  setIsChatOpen: (isOpen: boolean) => void;

  // Snapshot actions
  addSnapshot: (snapshot: Snapshot) => void;
  restoreSnapshot: (index: number) => void;
  getCurrentSnapshot: () => Snapshot | null;

  // AI actions
  addAISuggestion: (suggestion: AISuggestion) => void;
  setIsAILoading: (isLoading: boolean) => void;
  setAIChatOpen: (isOpen: boolean) => void;
  clearAISuggestions: () => void;

  // UI actions
  setSidebarOpen: (isOpen: boolean) => void;
  setTheme: (theme: "dark" | "light") => void;
  updateUserPresence: (userId: string, user: User) => void;
  removeUserPresence: (userId: string) => void;

  // Reset
  reset: () => void;
}

const initialState: Omit<EditorStore, "setSession" | "addUser" | "removeUser" | "setCode" | "setLanguage" | "setCursorPosition" | "updateUserCursor" | "setIsExecuting" | "setExecutionResult" | "addExecutionToHistory" | "addChatMessage" | "setIsChatOpen" | "addSnapshot" | "restoreSnapshot" | "getCurrentSnapshot" | "addAISuggestion" | "clearAISuggestions" | "setIsAILoading" | "setAIChatOpen" | "setSidebarOpen" | "setTheme" | "updateUserPresence" | "removeUserPresence" | "reset"> = {
  session: null,
  users: [],
  currentUserId: nanoid(),
  code: "",
  language: "javascript",
  selectedLanguage: "javascript",
  cursorPosition: { line: 0, column: 0 },
  isExecuting: false,
  executionResult: null,
  executionHistory: [],
  chatMessages: [],
  isChatOpen: false,
  snapshots: [],
  currentSnapshotIndex: -1,
  aiSuggestions: [],
  isAILoading: false,
  aiChatOpen: false,
  sidebarOpen: true,
  theme: "dark",
  userPresence: new Map(),
};

export const useEditorStore = create<EditorStore>((set, get) => ({
  ...initialState,

  setSession: (session) => set({ session }),

  addUser: (user) =>
    set((state) => ({
      users: [...state.users, user],
      userPresence: new Map(state.userPresence).set(user.id, user),
    })),

  removeUser: (userId) =>
    set((state) => ({
      users: state.users.filter((u) => u.id !== userId),
      userPresence: new Map(state.userPresence) as Map<string, User>,
    })),

  setCode: (code) => set({ code }),

  setLanguage: (language) => set({ language }),

  setCursorPosition: (position) => set({ cursorPosition: position }),

  updateUserCursor: (userId, position) =>
    set((state) => ({
      users: state.users.map((u) =>
        u.id === userId ? { ...u, cursorPosition: position } : u
      ),
    })),

  setIsExecuting: (isExecuting) => set({ isExecuting }),

  setExecutionResult: (result) => set({ executionResult: result }),

  addExecutionToHistory: (result) =>
    set((state) => ({
      executionHistory: [...state.executionHistory, result],
    })),

  addChatMessage: (message) =>
    set((state) => ({
      chatMessages: [...state.chatMessages, message],
    })),

  setIsChatOpen: (isOpen) => set({ isChatOpen: isOpen }),

  addSnapshot: (snapshot) =>
    set((state) => ({
      snapshots: [...state.snapshots, snapshot],
      currentSnapshotIndex: state.snapshots.length,
    })),

  restoreSnapshot: (index) => {
    const snapshot = get().snapshots[index];
    if (snapshot) {
      set({
        code: snapshot.code,
        currentSnapshotIndex: index,
      });
    }
  },

  getCurrentSnapshot: () => {
    const state = get();
    return state.snapshots[state.currentSnapshotIndex] || null;
  },

  addAISuggestion: (suggestion) =>
    set((state) => ({
      aiSuggestions: [...state.aiSuggestions, suggestion],
    })),

  setIsAILoading: (isLoading) => set({ isAILoading: isLoading }),

  setAIChatOpen: (isOpen) => set({ aiChatOpen: isOpen }),

  clearAISuggestions: () => set({ aiSuggestions: [] }),

  setSidebarOpen: (isOpen) => set({ sidebarOpen: isOpen }),

  setTheme: (theme) => set({ theme }),

  updateUserPresence: (userId, user) =>
    set((state) => ({
      userPresence: new Map(state.userPresence).set(userId, user),
    })),

  removeUserPresence: (userId) =>
    set((state) => {
      const newPresence = new Map(state.userPresence);
      newPresence.delete(userId);
      return { userPresence: newPresence };
    }),

  reset: () => set(initialState),
}));
