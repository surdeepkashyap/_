import test from 'node:test';
import assert from 'node:assert/strict';
import { SHIPPED_PROJECTS } from '../data/portfolioData';
import {
  filterProjects,
  runProjectSandbox,
  stepParticleTargets,
  validateContactForm,
} from './portfolioLogic';

test('filterProjects filters by category and selected tech stack', () => {
  const all = filterProjects(SHIPPED_PROJECTS, 'All');
  assert.equal(all.length, SHIPPED_PROJECTS.length);

  const visionOnly = filterProjects(SHIPPED_PROJECTS, 'Computer Vision');
  assert.equal(visionOnly.length, 2);
  assert.equal(visionOnly[0].id, 'image-classifier');

  const dockerProjects = filterProjects(SHIPPED_PROJECTS, 'All', 'Docker');
  assert.ok(dockerProjects.length >= 2);
  assert.ok(dockerProjects.every((p) => p.stack.includes('Docker')));
});

test('validateContactForm enforces required fields and email format', () => {
  const emptyResult = validateContactForm({ name: '', email: '', message: '' });
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.name);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.message);

  const badEmail = validateContactForm({
    name: 'Anika',
    email: 'not-an-email',
    message: 'Interested in collaborating on an NLP project.',
  });
  assert.equal(badEmail.valid, false);
  assert.ok(badEmail.errors.email);

  const validResult = validateContactForm({
    name: 'Anika Kumar',
    email: 'anika@fintech.example',
    message: 'Looking to collaborate on a production ML forecasting pipeline.',
  });
  assert.equal(validResult.valid, true);
  assert.deepEqual(validResult.errors, {});
});

test('runProjectSandbox produces deterministic outputs across project types', () => {
  const sentiment = runProjectSandbox(
    'sentiment-api',
    'Amazing fast service and clean deployment!'
  );
  assert.match(sentiment.headline, /POSITIVE/);

  const driftHigh = runProjectSandbox('mlops-drift-radar', '0.32');
  assert.match(driftHigh.headline, /CRITICAL DRIFT/);

  const driftLow = runProjectSandbox('mlops-drift-radar', '0.08');
  assert.match(driftLow.headline, /HEALTHY/);

  const gateway = runProjectSandbox('model-serving-gateway', 'canary-v2.4');
  assert.match(gateway.headline, /Canary Gate: Healthy/);
});

test('stepParticleTargets pulls particles toward target and repels near pointer', () => {
  const initial = [
    {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      targetX: 100,
      targetY: 50,
      color: '#F2B705',
      size: 2,
    },
  ];
  const stepped = stepParticleTargets(initial, 500, 500, false);
  assert.ok(stepped[0].x > 0);
  assert.ok(stepped[0].y > 0);

  const repelled = stepParticleTargets(
    [
      {
        x: 100,
        y: 100,
        vx: 0,
        vy: 0,
        targetX: 100,
        targetY: 100,
        color: '#F2B705',
        size: 2,
      },
    ],
    90,
    100,
    true
  );
  assert.ok(repelled[0].vx > 0);
});
