import { AISuggestion } from "@/types";
import { nanoid } from "nanoid";

// Mock AI service - In production, integrate with OpenAI API
export class AIService {
  private apiKey: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.NEXT_PUBLIC_OPENAI_API_KEY || "";
  }

  async getSuggestions(code: string, language: string, context?: string): Promise<AISuggestion> {
    try {
      // Simulate API call
      const suggestion = await this.generateSuggestion(code, language, context);
      return {
        id: nanoid(),
        type: "suggestion",
        content: suggestion,
        timestamp: new Date(),
      };
    } catch (error) {
      console.error("AI suggestion error:", error);
      throw error;
    }
  }

  async reviewCode(code: string, language: string): Promise<AISuggestion[]> {
    try {
      // Simulate code review
      const reviews = await this.performCodeReview(code, language);
      return reviews.map((review) => ({
        id: nanoid(),
        type: "review",
        content: review,
        timestamp: new Date(),
      }));
    } catch (error) {
      console.error("Code review error:", error);
      throw error;
    }
  }

  async fixError(error: string, code: string, language: string): Promise<AISuggestion> {
    try {
      const fix = await this.suggestFix(error, code, language);
      return {
        id: nanoid(),
        type: "fix",
        content: fix.suggestion,
        codeBlock: fix.codeBlock,
        timestamp: new Date(),
      };
    } catch (error) {
      console.error("Error fix suggestion error:", error);
      throw error;
    }
  }

  async explainCode(code: string, language: string): Promise<AISuggestion> {
    try {
      const explanation = await this.generateExplanation(code, language);
      return {
        id: nanoid(),
        type: "explanation",
        content: explanation,
        timestamp: new Date(),
      };
    } catch (error) {
      console.error("Code explanation error:", error);
      throw error;
    }
  }

  private async generateSuggestion(code: string, language: string, context?: string): Promise<string> {
    // Mock implementation
    // In production, call OpenAI API with proper prompting
    const suggestions = {
      javascript: [
        "Consider using arrow functions for cleaner syntax",
        "You could use destructuring to simplify variable assignment",
        "Using const instead of let for immutable variables is a best practice",
        "Consider using template literals for better string handling",
      ],
      python: [
        "Consider using list comprehensions for more Pythonic code",
        "Type hints would improve code clarity",
        "This function could benefit from a docstring",
        "Consider using f-strings for string formatting",
      ],
    };

    const langSuggestions = suggestions[language as keyof typeof suggestions] || suggestions.javascript;
    return langSuggestions[Math.floor(Math.random() * langSuggestions.length)];
  }

  private async performCodeReview(code: string, language: string): Promise<string[]> {
    const reviews = [
      "✓ Code is well-structured",
      "⚠ Consider adding error handling for edge cases",
      "⚠ Function is quite long, consider breaking it down",
      "✓ Variable names are descriptive",
      "⚠ Missing input validation",
    ];
    return reviews.slice(0, Math.ceil(Math.random() * 3) + 1);
  }

  private async suggestFix(error: string, code: string, language: string): Promise<{ suggestion: string; codeBlock: string }> {
    return {
      suggestion: `Try this fix for the error: ${error}`,
      codeBlock: code, // In production, generate corrected code
    };
  }

  private async generateExplanation(code: string, language: string): Promise<string> {
    return `This ${language} code demonstrates fundamental programming concepts. It includes variable declaration, control flow, and function calls. For better understanding, consider adding comments to each section.`;
  }

  async generateTests(code: string, language: string): Promise<AISuggestion> {
    // Generate test cases
    return {
      id: nanoid(),
      type: "suggestion",
      content: `Test Cases for ${language}:
1. Test with empty input
2. Test with normal input
3. Test with edge cases
4. Test with invalid input`,
      timestamp: new Date(),
    };
  }

  async chatWithAI(message: string, context: string): Promise<string> {
    // Simulate AI chat response
    // In production, use OpenAI API
    const responses = [
      "That's a great question! Let me help you with that.",
      "I can help you debug this issue. Let me analyze the code.",
      "Based on your context, I would suggest this approach...",
      "This is a common pattern in modern development.",
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }
}

export const aiService = new AIService();
