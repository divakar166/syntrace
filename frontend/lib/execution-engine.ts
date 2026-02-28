import { TimelineStep } from '@/components/execution-timeline';
import { VariableInfo } from '@/components/variable-tracker';

export interface ExecutionResult {
  steps: TimelineStep[];
  variables: VariableInfo[];
  executionTime: number;
  error?: string;
}

export async function executeCodeOnBackend(
  code: string,
  language: string
): Promise<ExecutionResult> {
  if (language.toLowerCase() !== 'python') {
    return {
      steps: [],
      variables: [],
      executionTime: 0,
      error: 'Only Python is supported by the backend execution engine at this time.',
    };
  }

  try {
    const response = await fetch('http://localhost:8000/api/execute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code, language }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        steps: [],
        variables: [],
        executionTime: 0,
        error: errorData.detail || `Backend error: ${response.status} ${response.statusText}`,
      };
    }

    const result = await response.json();
    return result as ExecutionResult;
  } catch (error) {
    return {
      steps: [],
      variables: [],
      executionTime: 0,
      error: `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}
