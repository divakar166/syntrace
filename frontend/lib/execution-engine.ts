import { TimelineStep } from '@/components/execution-timeline';
import { VariableInfo } from '@/components/variable-tracker';

export interface ExecutionResult {
  steps: TimelineStep[];
  variables: VariableInfo[];
  executionTime: number;
  error?: string;
}

// Simulated execution for factorial
export function simulateExecution(
  code: string,
  language: string
): ExecutionResult {
  try {
    // Check if it's a factorial function
    const isFunctional = code.includes('def factorial') || code.includes('function factorial');

    if (!isFunctional) {
      return {
        steps: [],
        variables: [],
        executionTime: 0,
        error: 'Only factorial functions are supported for simulation',
      };
    }

    const steps: TimelineStep[] = [];
    const variables: Map<string, VariableInfo> = new Map();
    let stepNumber = 1;
    let timestamp = 0;

    // Parse function definition
    const lines = code.split('\n').filter((line) => line.trim());
    const functionDefLine = lines.findIndex((l) =>
      l.includes('def factorial') || l.includes('function factorial')
    );

    if (functionDefLine === -1) {
      return {
        steps: [],
        variables: [],
        executionTime: 0,
        error: 'Factorial function not found',
      };
    }

    // Simulate factorial(5) execution
    const n = 5;

    function simulateFactorialCall(depth: number, currentN: number) {
      if (depth > 10) return; // Prevent infinite recursion

      const paramLine = functionDefLine + 1;
      timestamp += 10;

      // Step: function call with parameter
      steps.push({
        id: `step-${stepNumber}`,
        stepNumber: stepNumber++,
        lineNumber: paramLine,
        code: `${language === 'python' ? 'def' : 'function'} factorial(${currentN})`,
        timestamp,
        variables: Object.fromEntries(variables),
      });

      // Update n parameter
      if (!variables.has('n')) {
        variables.set('n', {
          name: 'n',
          value: currentN,
          type: 'number',
          status: 'created',
          history: [currentN],
        });
      } else {
        const varInfo = variables.get('n')!;
        varInfo.value = currentN;
        varInfo.status = 'modified';
        varInfo.history.push(currentN);
      }

      timestamp += 10;

      // Step: condition check
      steps.push({
        id: `step-${stepNumber}`,
        stepNumber: stepNumber++,
        lineNumber: functionDefLine + 2,
        code: `if n == 0:  # ${currentN} == 0 → ${currentN === 0}`,
        timestamp,
        variables: Object.fromEntries(variables),
      });

      if (currentN === 0) {
        timestamp += 10;

        // Step: return statement
        steps.push({
          id: `step-${stepNumber}`,
          stepNumber: stepNumber++,
          lineNumber: functionDefLine + 3,
          code: `return 1`,
          timestamp,
          variables: Object.fromEntries(variables),
        });

        if (!variables.has('result')) {
          variables.set('result', {
            name: 'result',
            value: 1,
            type: 'number',
            status: 'created',
            history: [1],
          });
        }

        return 1;
      }

      // Recursive call
      timestamp += 10;
      steps.push({
        id: `step-${stepNumber}`,
        stepNumber: stepNumber++,
        lineNumber: functionDefLine + 4,
        code: `return n * factorial(n-1)  # ${currentN} * factorial(${currentN - 1})`,
        timestamp,
        variables: Object.fromEntries(variables),
      });

      const factorialResult = simulateFactorialCall(depth + 1, currentN - 1);

      // Combine result
      timestamp += 10;
      const result = currentN * factorialResult;

      steps.push({
        id: `step-${stepNumber}`,
        stepNumber: stepNumber++,
        lineNumber: functionDefLine + 4,
        code: `return ${result}  # Combined result`,
        timestamp,
        variables: Object.fromEntries(variables),
      });

      return result;
    }

    // Start simulation
    timestamp += 10;
    steps.push({
      id: `step-${stepNumber}`,
      stepNumber: stepNumber++,
      lineNumber: lines.length - 1,
      code: `result = factorial(${n})`,
      timestamp,
      variables: Object.fromEntries(variables),
    });

    const finalResult = simulateFactorialCall(0, n);

    if (!variables.has('result')) {
      variables.set('result', {
        name: 'result',
        value: finalResult,
        type: 'number',
        status: 'created',
        history: [finalResult],
      });
    } else {
      const varInfo = variables.get('result')!;
      varInfo.value = finalResult;
      varInfo.status = 'modified';
      varInfo.history.push(finalResult);
    }

    timestamp += 10;
    steps.push({
      id: `step-${stepNumber}`,
      stepNumber: stepNumber++,
      lineNumber: lines.length - 1,
      code: `result = ${finalResult}`,
      timestamp,
      variables: Object.fromEntries(variables),
    });

    return {
      steps,
      variables: Array.from(variables.values()),
      executionTime: timestamp,
    };
  } catch (error) {
    return {
      steps: [],
      variables: [],
      executionTime: 0,
      error: `Execution error: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}
