import { NextRequest, NextResponse } from 'next/server';
import { aiService } from '@/utils/ai';

export async function POST(request: NextRequest) {
  try {
    const { action, code, language, error, context } = await request.json();

    if (!action || !code || !language) {
      return NextResponse.json(
        { error: 'Action, code, and language are required' },
        { status: 400 }
      );
    }

    let result;

    switch (action) {
      case 'suggest':
        result = await aiService.getSuggestions(code, language, context);
        break;
      case 'review':
        result = await aiService.reviewCode(code, language);
        break;
      case 'fix':
        if (!error) {
          return NextResponse.json(
            { error: 'Error message required for fix action' },
            { status: 400 }
          );
        }
        result = await aiService.fixError(error, code, language);
        break;
      case 'explain':
        result = await aiService.explainCode(code, language);
        break;
      case 'tests':
        result = await aiService.generateTests(code, language);
        break;
      default:
        return NextResponse.json(
          { error: `Unknown action: ${action}` },
          { status: 400 }
        );
    }

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'AI request failed' },
      { status: 500 }
    );
  }
}
