import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialSnapshot,
  pushCradle,
  performBlink,
  applyAct1Choice,
  focusShadow,
  applyAct2Choice,
  clearDustPile,
  canAdvanceAct2,
  attemptCrossSelf,
  advanceAct4Step,
  lightMorningStove,
  triggerRealityFlash,
  stepSimulation,
  jumpToAct,
  getEpilogueEndingLabel,
} from './engine';

test('pushCradle updates velocity, creak side, and reduces cry level on alternating pushes', () => {
  const start = createInitialSnapshot('playing', 1);
  const pushedLeft = pushCradle(start, -1, 0.8);
  assert.equal(pushedLeft.creakSide, 'left');
  assert.ok(pushedLeft.cradleVelocity < 0);
  assert.ok(pushedLeft.rockProgress > start.rockProgress);
  assert.ok(pushedLeft.cryLevel < start.cryLevel);

  const pushedRight = pushCradle(pushedLeft, 1, 0.8);
  assert.equal(pushedRight.creakSide, 'right');
  assert.equal(pushedRight.creakTick, 2);
});

test('performBlink restores eyelid openness and lowers exhaustion', () => {
  const tired = { ...createInitialSnapshot('playing', 1), blinkOpen: 0.3, exhaustion: 68 };
  const blinked = performBlink(tired);
  assert.equal(blinked.blinkOpen, 1);
  assert.ok(blinked.exhaustion < tired.exhaustion);
});

test('Act 1 choices trigger distinct physical consequences', () => {
  const s = createInitialSnapshot('playing', 1);
  const fed = applyAct1Choice(s, 'feed');
  assert.equal(fed.act1Choice, 'feed');
  assert.equal(fed.scratchFlash, 1);
  assert.ok(fed.cryLevel > s.cryLevel);

  const sung = applyAct1Choice(s, 'lullaby');
  assert.equal(sung.act1Choice, 'lullaby');
  assert.ok(sung.cryLevel < s.cryLevel);
});

test('Act 2 requires dispelling both shadows and completing branch before advancing', () => {
  let s = createInitialSnapshot('playing', 2);
  assert.equal(canAdvanceAct2(s), false);

  s = focusShadow(s, 'stove', 100);
  assert.equal(s.delusionsDispelled, 1);
  assert.equal(canAdvanceAct2(s), false);

  s = focusShadow(s, 'bench', 100);
  assert.equal(s.delusionsDispelled, 2);
  assert.equal(canAdvanceAct2(s), false);

  s = applyAct2Choice(s, 'sweep');
  assert.equal(canAdvanceAct2(s), false);
  s = clearDustPile(s, 0);
  s = clearDustPile(s, 1);
  assert.equal(canAdvanceAct2(s), false);
  s = clearDustPile(s, 2);
  assert.equal(canAdvanceAct2(s), true);
});

test('Act 3 cross attempt increments attempts and paralysis progress', () => {
  const s = createInitialSnapshot('playing', 3);
  const after = attemptCrossSelf(s);
  assert.equal(after.act3CrossAttempts, 1);
  assert.ok(after.act3Progress > s.act3Progress);
});

test('Act 4 ritual enforces strict ordered progression', () => {
  let s = createInitialSnapshot('playing', 4);
  // Skipping step must be ignored
  const skipped = advanceAct4Step(s, 'lock_stove');
  assert.equal(skipped.act4Step, 'pick_log');

  s = advanceAct4Step(s, 'pick_log');
  assert.equal(s.act4Step, 'lock_stove');
  s = advanceAct4Step(s, 'lock_stove');
  assert.equal(s.act4Step, 'find_mitya');
  s = advanceAct4Step(s, 'find_mitya');
  assert.equal(s.act4Step, 'done');
});

test('Act 5 reality flash activates and expires cleanly via stepSimulation', () => {
  let s = createInitialSnapshot('playing', 5);
  s = lightMorningStove(s);
  assert.equal(s.act5StoveLit, true);

  s = triggerRealityFlash(s);
  assert.equal(s.act5RealityActive, true);
  assert.equal(s.act5HasListened, true);

  for (let i = 0; i < 65; i += 1) {
    s = stepSimulation(s, 0.05);
  }
  assert.equal(s.act5RealityActive, false);
});

test('jumpToAct preserves cumulative delusionsDispelled and chooses accurate ending label', () => {
  let s = createInitialSnapshot('playing', 2);
  s = focusShadow(s, 'stove', 100);
  s = focusShadow(s, 'bench', 100);
  s = jumpToAct(s, 5);
  s = triggerRealityFlash(s);
  const ending = getEpilogueEndingLabel(s);
  assert.equal(ending.title, 'Прозрение сквозь морок');
});
