import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDomainRadarSeries,
  filterAndSortSkills,
  flattenTechSkills,
  getProficiencyTier,
} from './skillMatrix';
import type { TechCategory } from '../data/portfolioData';

const SAMPLE_CATEGORIES: TechCategory[] = [
  {
    label: 'ML & Deep Learning',
    items: [
      { name: 'PyTorch', role: 'DL', years: '3+ yrs', proficiency: 94 },
      { name: 'Transformers', role: 'NLP', years: '2+ yrs', proficiency: 90 },
      { name: 'LangChain', role: 'RAG', years: '2 yrs', proficiency: 82 },
    ],
  },
  {
    label: 'Backend & MLOps',
    items: [
      { name: 'FastAPI', role: 'API', years: '3 yrs', proficiency: 91 },
      { name: 'AWS', role: 'Cloud', years: '2 yrs', proficiency: 79 },
    ],
  },
];

test('getProficiencyTier classifies scores cleanly', () => {
  assert.equal(getProficiencyTier(95), 'Expert');
  assert.equal(getProficiencyTier(90), 'Expert');
  assert.equal(getProficiencyTier(85), 'Advanced');
  assert.equal(getProficiencyTier(82), 'Advanced');
  assert.equal(getProficiencyTier(79), 'Proficient');
});

test('flattenTechSkills and filterAndSortSkills filter and order accurately', () => {
  const flat = flattenTechSkills(SAMPLE_CATEGORIES);
  assert.equal(flat.length, 5);

  const byScore = filterAndSortSkills(flat, 'All', 'proficiency');
  assert.equal(byScore[0].name, 'PyTorch');
  assert.equal(byScore[byScore.length - 1].name, 'AWS');

  const backendOnly = filterAndSortSkills(flat, 'Backend & MLOps', 'name');
  assert.deepEqual(
    backendOnly.map((s) => s.name),
    ['AWS', 'FastAPI']
  );
});

test('buildDomainRadarSeries computes domain averages and peaks deterministically', () => {
  const flat = flattenTechSkills(SAMPLE_CATEGORIES);
  const series = buildDomainRadarSeries(flat);
  assert.equal(series.length, 6);

  const nlp = series.find((d) => d.domain === 'NLP & LLMs');
  assert.ok(nlp);
  assert.equal(nlp.score, 86);
  assert.equal(nlp.peak, 90);
  assert.equal(nlp.count, 2);
});
