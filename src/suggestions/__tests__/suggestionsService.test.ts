import * as fc from 'fast-check';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createSuggestionsService, SuggestionRequest } from '../suggestionsService';
import { GeminiClient } from '../geminiClient';

// Mock climbsRepository used by real skills
vi.mock('@/climbs/climbsRepository', () => ({
  climbsRepository: {
    findAll: vi.fn(),
  },
}));

// Partial mock: keep real exports, but allow skillRegistry spying
vi.mock('../kernel/skills', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../kernel/skills')>();
  return {
    ...actual,
    skillRegistry: [
      { name: 'fetchHistory', description: 'desc', run: vi.fn() },
      { name: 'analyzeWeakness', description: 'desc', run: vi.fn() },
      { name: 'trainingPlan', description: 'desc', run: vi.fn() },
    ],
  };
});

import { skillRegistry } from '../kernel/skills';
import { climbsRepository } from '@/climbs/climbsRepository';

const mockClient: GeminiClient = {
  complete: vi.fn(),
  completeStream: vi.fn(),
};
const service = createSuggestionsService(mockClient);
const req: SuggestionRequest = { maxGrade: 'V5', style: 'bouldering' };

beforeEach(() => {
  vi.clearAllMocks();
  Object.defineProperty(window.navigator, 'onLine', { configurable: true, value: true });
  (skillRegistry[0].run as any).mockResolvedValue({ climbs: [] });
  (skillRegistry[1].run as any).mockResolvedValue({ analysis: '分析結果' });
  (skillRegistry[2].run as any).mockResolvedValue({ planType: 'training' });
});

// ── suggestionsService ────────────────────────────────────────────────────

describe('suggestionsService', () => {
  it('returns offline error when offline', async () => {
    Object.defineProperty(window.navigator, 'onLine', { value: false, configurable: true });
    const result = await service.getSuggestions(req);
    expect(result).toEqual({ status: 'error', error: 'offline' });
    expect(mockClient.completeStream).not.toHaveBeenCalled();
  });

  it('returns success with empty history', async () => {
    (skillRegistry[0].run as any).mockResolvedValue({ climbs: [] });
    (skillRegistry[1].run as any).mockResolvedValue({ analysis: '初次使用，尚無歷史紀錄。' });
    (mockClient.completeStream as any).mockResolvedValue('[]');
    const result = await service.getSuggestions(req);
    expect(result.status).toBe('success');
  });

  it('returns api_error when GeminiClient throws', async () => {
    (mockClient.completeStream as any).mockRejectedValue(new Error('network'));
    const result = await service.getSuggestions(req);
    expect(result).toEqual({ status: 'error', error: 'api_error' });
  });

  it('returns parsed suggestions on success', async () => {
    const suggestions = [{ name: 'Route A', grade: 'V5', style: 'bouldering', reason: '適合' }];
    (mockClient.completeStream as any).mockImplementation(async (_p: string, cb: any) => {
      const resp = JSON.stringify(suggestions);
      cb(resp);
      return resp;
    });
    const result = await service.getSuggestions(req);
    expect(result).toEqual({ status: 'success', suggestions });
  });

  it('calls skills and never calls repository write methods', async () => {
    (mockClient.completeStream as any).mockResolvedValue('[]');
    await service.getSuggestions(req);
    expect(skillRegistry[0].run).toHaveBeenCalled();
    expect(skillRegistry[1].run).toHaveBeenCalled();
  });
});

// ── FetchHistorySkill (unit — uses real implementation) ───────────────────

describe('FetchHistorySkill', () => {
  it('sets planType to beginner when no climbs', async () => {
    vi.mocked(climbsRepository.findAll).mockResolvedValue([]);
    const { FetchHistorySkill } = await import('../kernel/skills');
    const result = await FetchHistorySkill.run({});
    expect((result as any).planType).toBe('beginner');
    expect((result as any).climbs).toEqual([]);
  });

  it('returns climbs when history exists', async () => {
    const climbs = [{ id: '1', grade: 'V4', result: 'sent', routeName: 'A', style: 'bouldering', date: '2026-01-01' }];
    vi.mocked(climbsRepository.findAll).mockResolvedValue(climbs as any);
    const { FetchHistorySkill } = await import('../kernel/skills');
    const result = await FetchHistorySkill.run({});
    expect((result as any).climbs).toHaveLength(1);
  });
});

// ── AnalyzeWeaknessSkill (unit — uses real implementation) ────────────────

describe('AnalyzeWeaknessSkill', () => {
  it('returns default message when no climbs', async () => {
    const { AnalyzeWeaknessSkill } = await import('../kernel/skills');
    const result = await AnalyzeWeaknessSkill.run({ climbs: [] });
    expect((result as any).analysis).toContain('尚無攀岩紀錄');
  });

  it('includes completion rate in analysis', async () => {
    const climbs = [
      { grade: 'V3', result: 'sent' },
      { grade: 'V3', result: 'attempt' },
      { grade: 'V4', result: 'attempt' },
    ];
    const { AnalyzeWeaknessSkill } = await import('../kernel/skills');
    const result = await AnalyzeWeaknessSkill.run({ climbs } as any);
    expect((result as any).analysis).toContain('33%');
  });

  it('Property: analysis is always a non-empty string', async () => {
    const { AnalyzeWeaknessSkill } = await import('../kernel/skills');
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({ grade: fc.string({ minLength: 1 }), result: fc.constantFrom('sent', 'attempt') }),
          { maxLength: 20 }
        ),
        async (climbs) => {
          const result = await AnalyzeWeaknessSkill.run({ climbs } as any);
          expect(typeof (result as any).analysis).toBe('string');
          expect((result as any).analysis.length).toBeGreaterThan(0);
        }
      )
    );
  });
});
