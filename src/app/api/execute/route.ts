import { NextRequest, NextResponse } from 'next/server';
import { execSync } from 'child_process';

export async function POST(request: NextRequest) {
  try {
    const { code, language, timeout, stdin } = await request.json();

    if (!code || !language) {
      return NextResponse.json(
        { error: 'Code and language are required' },
        { status: 400 }
      );
    }

    const startTime = Date.now();
    let result;

    // Execute JavaScript directly in Node.js
    if (language === 'javascript' || language === 'typescript') {
      result = await executeJavaScriptNode(code);
    } else {
      // For other languages, use a backend service or fall back to JDoodle
      result = await executeViaExternalService(code, language, stdin);
    }

    const executionTime = Date.now() - startTime;

    return NextResponse.json({
      ...result,
      executionTime,
      timestamp: new Date(),
    });
  } catch (error) {
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Execution failed',
        success: false,
        stdout: '',
        stderr: error instanceof Error ? error.message : 'Unknown error',
        executionTime: 0,
        memoryUsed: 0,
      },
      { status: 500 }
    );
  }
}

async function executeJavaScriptNode(code: string): Promise<any> {
  return new Promise((resolve) => {
    try {
      let output = '';
      let errorOutput = '';
      let hasError = false;

      const originalLog = console.log;
      const originalError = console.error;

      console.log = (...args: any[]) => {
        output += args.join(' ') + '\n';
      };

      console.error = (...args: any[]) => {
        errorOutput += args.join(' ') + '\n';
        hasError = true;
      };

      const timeoutId = setTimeout(() => {
        console.log = originalLog;
        console.error = originalError;
        resolve({
          success: false,
          stdout: output,
          stderr: 'Execution timeout (10 seconds)',
          memoryUsed: 0,
        });
      }, 10000);

      try {
        const func = new Function(code);
        func();
      } catch (err) {
        hasError = true;
        errorOutput = err instanceof Error ? err.message : String(err);
      }

      clearTimeout(timeoutId);
      console.log = originalLog;
      console.error = originalError;

      resolve({
        success: !hasError,
        stdout: output,
        stderr: errorOutput,
        memoryUsed: 0,
      });
    } catch (error) {
      resolve({
        success: false,
        stdout: '',
        stderr: error instanceof Error ? error.message : 'Execution failed',
        memoryUsed: 0,
      });
    }
  });
}

async function executeViaExternalService(code: string, language: string, stdin?: string): Promise<any> {
  try {
    const languageMap: Record<string, string> = {
      python: 'python3',
      python3: 'python3',
      cpp: 'cpp14',
      c: 'c',
      java: 'java',
      rust: 'rust',
      go: 'go',
    };

    const jdoodleLanguage = languageMap[language] || language;

    const response = await fetch('https://api.jdoodle.com/execute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        clientId: process.env.JDOODLE_CLIENT_ID || 'demo',
        clientSecret: process.env.JDOODLE_CLIENT_SECRET || 'demo',
        script: code,
        language: jdoodleLanguage,
        versionIndex: '0',
        stdin: stdin || '',
      }),
    });

    if (!response.ok) {
      throw new Error(`JDoodle API error: ${response.statusText}`);
    }

    const data = await response.json() as any;

    return {
      success: data.statusCode === 200,
      stdout: data.output || '',
      stderr: data.error || (data.statusCode !== 200 ? 'Execution failed' : ''),
      memoryUsed: 0,
    };
  } catch (error) {
    return {
      success: false,
      stdout: '',
      stderr: error instanceof Error ? error.message : 'Failed to execute code',
      memoryUsed: 0,
    };
  }
}

export const config = {
  runtime: 'nodejs',
};
