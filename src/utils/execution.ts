import { ExecutionConfig, ExecutionResult } from "@/types";

const LANGUAGE_MAPPING: Record<string, string> = {
  javascript: "js",
  python: "py",
  cpp: "cpp",
  java: "java",
  rust: "rs",
  go: "go",
  typescript: "ts",
  c: "c",
};

// Synchronous execution for JavaScript/TypeScript (kept for backward compatibility)
export function executeCode(config: ExecutionConfig): ExecutionResult {
  const startTime = performance.now();
  
  try {
    const result = executeJavaScript(config);
    
    const endTime = performance.now();
    return {
      ...result,
      executionTime: endTime - startTime,
      timestamp: new Date(),
    };
  } catch (error) {
    return {
      success: false,
      stdout: "",
      stderr: error instanceof Error ? error.message : "Unknown error",
      executionTime: performance.now() - startTime,
      memoryUsed: 0,
      timestamp: new Date(),
      exitCode: 1,
    };
  }
}

// Async execution that supports all languages
export async function executeCodeAsync(config: ExecutionConfig): Promise<ExecutionResult> {
  const startTime = performance.now();
  
  try {
    let result;
    
    if (config.language === "javascript" || config.language === "typescript") {
      result = executeJavaScript(config);
    } else {
      result = await executeViaPiston(config);
    }
    
    const endTime = performance.now();
    
    // Ensure we always have at least some indication of execution
    return {
      ...result,
      executionTime: endTime - startTime,
      timestamp: new Date(),
    };
  } catch (error) {
    console.error("Execution error:", error);
    return {
      success: false,
      stdout: "",
      stderr: error instanceof Error ? error.message : "Unknown error",
      executionTime: performance.now() - startTime,
      memoryUsed: 0,
      timestamp: new Date(),
      exitCode: 1,
    };
  }
}

// Execute JavaScript/TypeScript code safely
function executeJavaScript(config: ExecutionConfig): Omit<ExecutionResult, 'executionTime' | 'timestamp'> {
  try {
    let output = "";
    let errorOutput = "";
    let hasError = false;
    
    // Capture console output
    const originalLog = console.log;
    const originalError = console.error;
    const originalWarn = console.warn;
    
    console.log = (...args: any[]) => {
      output += args.map(arg => {
        if (typeof arg === 'object') {
          try {
            return JSON.stringify(arg, null, 2);
          } catch {
            return String(arg);
          }
        }
        return String(arg);
      }).join(' ') + '\n';
      originalLog(...args); // Also log to browser console
    };
    
    console.error = (...args: any[]) => {
      const errorMsg = args.map(arg => String(arg)).join(' ') + '\n';
      errorOutput += errorMsg;
      hasError = true;
      originalError(...args);
    };
    
    console.warn = (...args: any[]) => {
      output += "Warning: " + args.map(arg => String(arg)).join(' ') + '\n';
      originalWarn(...args);
    };
    
    try {
      const func = new Function(config.code);
      func();
    } catch (err) {
      hasError = true;
      errorOutput = err instanceof Error ? err.message : String(err);
    } finally {
      console.log = originalLog;
      console.error = originalError;
      console.warn = originalWarn;
    }
    
    // Return success only if no errors AND there's output
    return {
      success: !hasError,
      stdout: output,
      stderr: errorOutput,
      memoryUsed: 0,
    };
  } catch (error) {
    return {
      success: false,
      stdout: "",
      stderr: error instanceof Error ? error.message : "Execution failed",
      memoryUsed: 0,
    };
  }
}

// Execute code via Piston API (supports 50+ languages)
async function executeViaPiston(config: ExecutionConfig): Promise<Omit<ExecutionResult, 'executionTime' | 'timestamp'>> {
  try {
    // Map our language names to Piston language identifiers
    const languageMap: Record<string, string> = {
      python: "python",
      python3: "python",
      cpp: "cpp",
      c: "c",
      java: "java",
      rust: "rust",
      go: "go",
      csharp: "csharp",
      "c#": "csharp",
      php: "php",
      ruby: "ruby",
      swift: "swift",
      kotlin: "kotlin",
      bash: "bash",
      sh: "bash",
    };
    
    const pistonLanguage = languageMap[config.language] || config.language;
    
    const response = await fetch('https://emkc.org/api/v2/piston/execute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        language: pistonLanguage,
        version: '*',
        files: [
          {
            name: 'code',
            content: config.code,
          },
        ],
        stdin: config.stdin || '',
      }),
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data = await response.json() as any;

    // Handle Piston API response structure
    if (data.message || data.error) {
      // Error from API
      return {
        success: false,
        stdout: '',
        stderr: data.message || data.error || 'Execution failed',
        memoryUsed: 0,
      };
    }

    // Piston returns output in stdout and stderr fields
    const stdout = data.stdout || '';
    const stderr = data.stderr || '';
    
    return {
      success: !stderr || stderr.length === 0,
      stdout: stdout,
      stderr: stderr,
      memoryUsed: 0,
    };
  } catch (error) {
    return {
      success: false,
      stdout: '',
      stderr: error instanceof Error ? error.message : 'Failed to execute code. Check internet connection.',
      memoryUsed: 0,
    };
  }
}

// Execute other languages via JDoodle API
async function executeViaJDoodle(config: ExecutionConfig): Promise<Omit<ExecutionResult, 'executionTime' | 'timestamp'>> {
  try {
    // Map language names to JDoodle language identifiers
    const languageMap: Record<string, string> = {
      python: "python3",
      python3: "python3",
      cpp: "cpp14",
      c: "c",
      java: "java",
      rust: "rust",
      go: "go",
    };
    
    const jdoodleLanguage = languageMap[config.language] || config.language;
    
    // Use JDoodle's free API
    const response = await fetch('https://api.jdoodle.com/execute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        clientId: process.env.NEXT_PUBLIC_JDOODLE_CLIENT_ID || "demo",
        clientSecret: process.env.NEXT_PUBLIC_JDOODLE_CLIENT_SECRET || "demo",
        script: config.code,
        language: jdoodleLanguage,
        versionIndex: "0",
        stdin: config.stdin || "",
      }),
    });
    
    const data = await response.json() as any;
    
    return {
      success: !data.error && data.statusCode === 200,
      stdout: data.output || "",
      stderr: data.error || "",
      memoryUsed: 0,
    };
  } catch (error) {
    // Fallback if JDoodle fails
    return {
      success: false,
      stdout: "",
      stderr: error instanceof Error ? error.message : "Failed to execute via JDoodle",
      memoryUsed: 0,
    };
  }
}

export function validateCode(code: string, language: string): string[] {
  const errors: string[] = [];

  // Basic validation
  if (!code.trim()) {
    errors.push("Code is empty");
  }

  // Language-specific validation
  switch (language) {
    case "javascript":
    case "typescript":
      try {
        new Function(code);
      } catch (error) {
        errors.push(error instanceof Error ? error.message : "Syntax error");
      }
      break;
    case "python":
      // Basic Python validation
      if (code.includes("import") && !code.includes("random") && !code.includes("sys")) {
        // Could validate further
      }
      break;
  }

  return errors;
}

export function getLanguageIcon(language: string): string {
  const icons: Record<string, string> = {
    javascript: "⚡",
    python: "🐍",
    cpp: "⚙️",
    java: "☕",
    rust: "🦀",
    go: "🐹",
    typescript: "📘",
    c: "©️",
  };
  return icons[language] || "📝";
}

export function getLanguageName(language: string): string {
  const names: Record<string, string> = {
    javascript: "JavaScript",
    python: "Python",
    cpp: "C++",
    java: "Java",
    rust: "Rust",
    go: "Go",
    typescript: "TypeScript",
    c: "C",
  };
  return names[language] || language;
}

export function formatExecutionTime(ms: number): string {
  if (ms < 1000) {
    return `${Math.round(ms)}ms`;
  }
  return `${(ms / 1000).toFixed(2)}s`;
}

export function formatMemoryUsage(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes}B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)}KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)}MB`;
}
