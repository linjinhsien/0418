/**
 * Semantic Kernel-style Orchestrator
 */

// ── Skill interface ───────────────────────────────────────────────────────

export interface SkillContext {
  maxGrade?: string;
  style?: string;
  climbs?: unknown[];
  analysis?: string;
  planType?: string;
  [key: string]: unknown;
}

export interface Skill<TInput = SkillContext, TOutput = Partial<SkillContext>> {
  name: string;
  description: string;
  run(input: TInput): Promise<TOutput>;
}

// ── Kernel ────────────────────────────────────────────────────────────────

export class SemanticKernel {
  private skills = new Map<string, Skill<any, any>>();

  register<TIn, TOut>(skill: Skill<TIn, TOut>): this {
    this.skills.set(skill.name, skill);
    return this;
  }

  get<TIn, TOut>(name: string): Skill<TIn, TOut> {
    const skill = this.skills.get(name);
    if (!skill) throw new Error(`Skill "${name}" not registered`);
    return skill;
  }

  /** Sequential planner: runs skills in order, merging output into context */
  async plan(skillNames: string[], initialContext: SkillContext): Promise<SkillContext> {
    let ctx: SkillContext = { ...initialContext };
    for (const name of skillNames) {
      const skill = this.get(name);
      const output = await skill.run(ctx);
      ctx = { ...ctx, ...(output as SkillContext) };
    }
    return ctx;
  }
}

// ── Intent → plan mapping ─────────────────────────────────────────────────

import { SuggestionIntent } from './suggestionsService';

export function buildPlan(intent: SuggestionIntent): string[] {
  switch (intent) {
    case 'weakness':
      return ['fetchHistory', 'analyzeWeakness'];
    case 'training_plan':
      return ['fetchHistory', 'analyzeWeakness', 'trainingPlan'];
    case 'general':
    default:
      return ['fetchHistory', 'analyzeWeakness'];
  }
}

// ── generationConfig with responseMimeType ────────────────────────────────

export const GEMINI_GENERATION_CONFIG = {
  temperature: 0.7,
  maxOutputTokens: 2048,
  responseMimeType: 'application/json',
} as const;
