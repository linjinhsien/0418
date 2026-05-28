import { climbsRepository } from '@/climbs/climbsRepository';
import { Climb } from '@/climbs/types';
import { Skill, SkillContext } from '../orchestrator';

// ── 型別定義 (data-model.md) ──────────────────────────────────────────────

export interface AISuggestion {
  name: string;
  grade: string;
  style: string;
  reason: string;
}

export type { SkillContext };

// ── FetchHistorySkill ─────────────────────────────────────────────────────

export const FetchHistorySkill: Skill<SkillContext, Partial<SkillContext>> = {
  name: 'fetchHistory',
  description: '從 Firestore 抓取使用者的所有攀岩歷史紀錄',
  async run(ctx) {
    const climbs = await climbsRepository.findAll();
    return {
      climbs,
      planType: climbs.length === 0 ? 'beginner' : ctx.planType,
    };
  },
};

// ── AnalyzeWeaknessSkill ──────────────────────────────────────────────────

export const AnalyzeWeaknessSkill: Skill<SkillContext, Partial<SkillContext>> = {
  name: 'analyzeWeakness',
  description: '分析攀岩者的數據以找出弱點',
  async run({ climbs }) {
    const list = (climbs ?? []) as Climb[];

    if (list.length === 0) {
      return { analysis: '使用者尚無攀岩紀錄，建議從基礎力量與技巧開始。' };
    }

    const sentCount = list.filter(c => c.result === 'sent').length;
    const rate = Math.round((sentCount / list.length) * 100);

    // 找出失敗率最高的難度
    const gradeFailMap: Record<string, { total: number; failed: number }> = {};
    for (const c of list) {
      if (!gradeFailMap[c.grade]) gradeFailMap[c.grade] = { total: 0, failed: 0 };
      gradeFailMap[c.grade].total++;
      if (c.result !== 'sent') gradeFailMap[c.grade].failed++;
    }
    const weakestGrade = Object.entries(gradeFailMap)
      .sort((a, b) => b[1].failed / b[1].total - a[1].failed / a[1].total)[0]?.[0] ?? '';

    const topGrade = list.reduce((max, c) => (c.grade > max ? c.grade : max), '');

    return {
      analysis:
        `使用者共 ${list.length} 筆紀錄，完攀率 ${rate}%。` +
        `最高嘗試難度：${topGrade}。` +
        (weakestGrade ? `失敗率最高難度：${weakestGrade}，建議加強此區間訓練。` : ''),
    };
  },
};

// ── TrainingPlanSkill ─────────────────────────────────────────────────────

export const TrainingPlanSkill: Skill<SkillContext, Partial<SkillContext>> = {
  name: 'trainingPlan',
  description: '標記當前意圖為訓練計畫生成',
  async run() {
    return { planType: '4-week-intensive' };
  },
};

// ── Registry ──────────────────────────────────────────────────────────────

export const skillRegistry = [FetchHistorySkill, AnalyzeWeaknessSkill, TrainingPlanSkill];
