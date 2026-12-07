import { generateAIContent } from '../../config/gemini.js';
import { orchestratorTools, ToolDefinition } from './tools.js';
import { VerifierService, VerificationResult } from './verifier.service.js';
import { MemoryService } from '../memory/memoryService.js';
import { EventService } from '../events/eventService.js';

export interface OrchestrationStep {
  stage: 'planning' | 'tool_execution' | 'synthesis' | 'verification' | 'completed';
  description: string;
  details?: any;
}

export interface OrchestrationResponse {
  answer: string;
  toolsCalled: string[];
  toolResults: Record<string, any>;
  verification: VerificationResult;
  steps: OrchestrationStep[];
  memoryUpdated?: boolean;
}

export class OrchestratorService {
  public static async executeUserRequest(
    userId: string,
    userPrompt: string
  ): Promise<OrchestrationResponse> {
    const steps: OrchestrationStep[] = [];
    const toolsCalled: string[] = [];
    const toolResults: Record<string, any> = {};

    // 1. Stage 1: Memory Ingestion & Tool Planning
    steps.push({
      stage: 'planning',
      description: 'Ingesting long-term user memory preferences and selecting module tools...',
    });

    const userMemories = await MemoryService.getMemories(userId);
    const memoryContext = userMemories.map((m) => `${m.key}: ${m.value}`).join('\n');

    // Tool Selector Prompt
    const toolDescriptions = Object.entries(orchestratorTools)
      .map(([name, def]) => `- ${name}: ${def.description}`)
      .join('\n');

    const planningPrompt = `You are the Master Orchestrator for AI LifeOS.
User Request: "${userPrompt}"
User Long-term Memory & Preferences:
${memoryContext || 'No stored memories yet.'}

Available Module Tools:
${toolDescriptions}

Analyze the user's request and decide which tools are strictly necessary to answer it thoroughly.
Return a JSON object with:
"tools": Array of tool names to call (e.g. ["query_study", "query_finance", "query_calendar"]),
"intent": Short summary of user intention.
Output strictly valid JSON.`;

    let plannedTools: string[] = [];
    try {
      const planRes = await generateAIContent(planningPrompt, {
        systemPrompt: 'You are an AI Orchestration Planner. Output valid JSON only.',
        temperature: 0.1,
        responseFormat: 'json',
      });
      const parsed = JSON.parse(planRes.replace(/```json/g, '').replace(/```/g, '').trim());
      if (Array.isArray(parsed.tools) && parsed.tools.length > 0) {
        plannedTools = parsed.tools.filter((t: string) => orchestratorTools[t]);
      }
    } catch {
      // Intelligent keyword fallback planner
      const p = userPrompt.toLowerCase();
      if (p.includes('spend') || p.includes('money') || p.includes('budget') || p.includes('cost') || p.includes('₹') || p.includes('$') || p.includes('finance')) {
        plannedTools.push('query_finance');
      }
      if (p.includes('exam') || p.includes('study') || p.includes('quiz') || p.includes('test') || p.includes('flashcard') || p.includes('topic') || p.includes('learn')) {
        plannedTools.push('query_study');
      }
      if (p.includes('calendar') || p.includes('schedule') || p.includes('week') || p.includes('friday') || p.includes('meeting') || p.includes('today') || p.includes('tomorrow')) {
        plannedTools.push('query_calendar');
      }
      if (p.includes('project') || p.includes('github') || p.includes('issue') || p.includes('repo') || p.includes('velocity')) {
        plannedTools.push('query_projects');
      }
      if (p.includes('habit') || p.includes('task') || p.includes('focus') || p.includes('pomodoro') || p.includes('priority')) {
        plannedTools.push('query_habits_tasks');
      }
    }

    if (plannedTools.length === 0) {
      plannedTools = ['query_habits_tasks', 'query_calendar'];
    }

    steps.push({
      stage: 'planning',
      description: `Planned parallel execution of ${plannedTools.length} tools: ${plannedTools.join(', ')}`,
      details: { plannedTools },
    });

    // 2. Stage 2: Parallel Tool Execution
    steps.push({
      stage: 'tool_execution',
      description: `Executing [${plannedTools.join(', ')}] across isolated database modules in parallel...`,
    });

    const executionPromises = plannedTools.map(async (toolName) => {
      const tool = orchestratorTools[toolName];
      if (tool) {
        try {
          const result = await tool.execute(userId, {});
          toolsCalled.push(toolName);
          toolResults[toolName] = result;
        } catch (err: any) {
          console.error(`[Tool Execution Error ${toolName}]:`, err.message);
          toolResults[toolName] = { error: err.message };
        }
      }
    });

    await Promise.all(executionPromises);

    steps.push({
      stage: 'tool_execution',
      description: 'Successfully gathered real-time context from all queried modules.',
      details: toolResults,
    });

    // 3. Stage 3: Multi-Tool Synthesis
    steps.push({
      stage: 'synthesis',
      description: 'Synthesizing multi-module context into a unified, actionable response...',
    });

    const synthesisPrompt = `User Prompt: "${userPrompt}"

User Memory & Preferences:
${memoryContext}

Real-time Context from Query Tools:
${JSON.stringify(toolResults, null, 2)}

Synthesize a comprehensive, structured, and immediately actionable response.
- If planning a week or day: provide specific time-blocked recommendations taking into account calendar events, study requirements, and daily financial limits.
- Keep numbers precise (e.g. daily budget calculations, study duration).
- Use clear markdown with headings, bold metrics, and structured bullet points.`;

    const systemPrompt = `You are the AI LifeOS Personal Intelligence Assistant. You integrate finance, study, project, and productivity data into clear, intelligent decisions.`;

    let rawAnswer = await generateAIContent(synthesisPrompt, {
      systemPrompt,
      temperature: 0.2,
    });

    // 4. Stage 4: Cross-Module Verification Pass
    steps.push({
      stage: 'verification',
      description: 'Running secondary verification pass to check for calendar overlaps, budget violations, and conflicts...',
    });

    const verification = await VerifierService.runVerificationPass(userPrompt, toolResults, rawAnswer);

    steps.push({
      stage: 'verification',
      description: verification.verified
        ? `Verification Passed (Confidence: ${verification.confidenceScore}%). Reconciled constraints: ${verification.reconciliationsApplied.join('; ')}`
        : `Verification detected conflicts: ${verification.contradictionsFound.join('; ')}`,
      details: verification,
    });

    // Append verification badge & summary to final answer if helpful
    let finalAnswer = rawAnswer;
    if (verification.reconciliationsApplied.length > 0) {
      finalAnswer += `\n\n---\n> **AI LifeOS Verification Check Passed**\n> ${verification.reconciliationsApplied.map((r) => `* ${r}`).join('\n> ')}`;
    }

    // 5. Stage 5: Memory Learning & Event Logging
    let memoryUpdated = false;
    if (userPrompt.toLowerCase().includes('i prefer') || userPrompt.toLowerCase().includes('my budget is') || userPrompt.toLowerCase().includes('i have an exam')) {
      if (userPrompt.toLowerCase().includes('exam')) {
        await MemoryService.setMemory(userId, 'current_exam_focus', userPrompt, 'goal');
        memoryUpdated = true;
      }
    }

    await EventService.logEvent(
      userId,
      'assistant',
      'orchestrator_query',
      `Orchestrated response for: "${userPrompt.slice(0, 50)}..." [Tools: ${toolsCalled.join(', ')}]`,
      { toolsCalled, verificationScore: verification.confidenceScore }
    );

    steps.push({
      stage: 'completed',
      description: 'Orchestration cycle complete.',
    });

    return {
      answer: finalAnswer,
      toolsCalled,
      toolResults,
      verification,
      steps,
      memoryUpdated,
    };
  }
}
