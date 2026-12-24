import type { TechCategory } from '../data/portfolioData';

export type SkillCategoryFilter = 'All' | string;
export type SkillSortMode = 'proficiency' | 'name';

export interface SkillMatrixEntry {
  name: string;
  category: string;
  role: string;
  years: string;
  proficiency: number;
  tier: 'Expert' | 'Advanced' | 'Proficient';
}

export interface DomainRadarPoint {
  domain: string;
  score: number;
  peak: number;
  count: number;
}

export function getProficiencyTier(score: number): 'Expert' | 'Advanced' | 'Proficient' {
  if (score >= 90) return 'Expert';
  if (score >= 82) return 'Advanced';
  return 'Proficient';
}

export function flattenTechSkills(categories: TechCategory[]): SkillMatrixEntry[] {
  return categories.flatMap((cat) =>
    cat.items.map((item) => ({
      name: item.name,
      category: cat.label,
      role: item.role,
      years: item.years,
      proficiency: Math.max(0, Math.min(100, Math.round(item.proficiency))),
      tier: getProficiencyTier(item.proficiency),
    }))
  );
}

export function filterAndSortSkills(
  skills: SkillMatrixEntry[],
  category: SkillCategoryFilter,
  sortBy: SkillSortMode
): SkillMatrixEntry[] {
  const filtered =
    category === 'All' ? [...skills] : skills.filter((s) => s.category === category);

  filtered.sort((a, b) => {
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name);
    }
    if (b.proficiency !== a.proficiency) {
      return b.proficiency - a.proficiency;
    }
    return a.name.localeCompare(b.name);
  });

  return filtered;
}

const RADAR_DOMAIN_MAP: { domain: string; match: string[] }[] = [
  { domain: 'NLP & LLMs', match: ['Transformers', 'LangChain', 'ChromaDB'] },
  { domain: 'Deep Learning', match: ['PyTorch', 'TensorFlow', 'Python'] },
  { domain: 'Vision', match: ['Computer Vision', 'PyTorch', 'TensorFlow'] },
  { domain: 'Classical ML', match: ['Scikit-learn', 'Pandas', 'Python'] },
  { domain: 'Serving & API', match: ['FastAPI', 'Streamlit', 'Docker'] },
  { domain: 'MLOps & Cloud', match: ['MLOps', 'Docker', 'AWS', 'Git'] },
];

export function buildDomainRadarSeries(skills: SkillMatrixEntry[]): DomainRadarPoint[] {
  const byName = new Map(skills.map((s) => [s.name, s]));

  return RADAR_DOMAIN_MAP.map(({ domain, match }) => {
    const matched = match
      .map((name) => byName.get(name))
      .filter((s): s is SkillMatrixEntry => Boolean(s));

    if (matched.length === 0) {
      return { domain, score: 0, peak: 0, count: 0 };
    }

    const sum = matched.reduce((acc, s) => acc + s.proficiency, 0);
    const peak = Math.max(...matched.map((s) => s.proficiency));
    return {
      domain,
      score: Math.round(sum / matched.length),
      peak,
      count: matched.length,
    };
  });
}
