import type { ActId } from './story';

export type ScreenMode = 'title' | 'playing' | 'paused' | 'gameover';
export type Act1Choice = 'feed' | 'lullaby' | null;
export type Act2Choice = 'cloth' | 'sweep' | null;
export type Act4Step = 'pick_log' | 'lock_stove' | 'find_mitya' | 'done';

export interface GameSnapshot {
  screen: ScreenMode;
  act: ActId;
  exhaustion: number; // 0..100
  delusion: number; // 0..100
  maxExhaustion: number;
  maxDelusion: number;
  blinkOpen: number; // 0..1 (1 = fully open)
  cradleAngle: number; // -1..1
  cradleVelocity: number;
  rockRhythm: number; // 0..1 stability score
  rockProgress: number; // 0..100 act 1 rocking mastery
  cryLevel: number; // 0..100
  creakSide: 'left' | 'right' | null;
  creakTick: number;
  scratchFlash: number; // 0..1
  act1BeatIndex: number;
  act1Choice: Act1Choice;
  act2ShadowStove: number; // 0..100 reveal progress
  act2ShadowBench: number; // 0..100 reveal progress
  act2Choice: Act2Choice;
  act2DustCleared: [boolean, boolean, boolean];
  act2BranchJolt: number; // 0..1
  act3Progress: number; // 0..100 paralysis progression
  act3CrossAttempts: number;
  act3WhisperIndex: number;
  act4Step: Act4Step;
  act4LogDragging: boolean;
  act5StoveLit: boolean;
  act5RealityActive: boolean;
  act5RealityTimer: number; // seconds left
  act5HasListened: boolean;
  delusionsDispelled: number;
  elapsedSeconds: number;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function createInitialSnapshot(
  screen: ScreenMode = 'title',
  startAct: ActId = 1,
): GameSnapshot {
  const baseExhaustion =
    startAct === 1 ? 18 : startAct === 2 ? 36 : startAct === 3 ? 62 : startAct === 4 ? 44 : 10;
  const baseDelusion =
    startAct === 1 ? 14 : startAct === 2 ? 34 : startAct === 3 ? 72 : startAct === 4 ? 86 : 96;

  return {
    screen,
    act: startAct,
    exhaustion: baseExhaustion,
    delusion: baseDelusion,
    maxExhaustion: baseExhaustion,
    maxDelusion: baseDelusion,
    blinkOpen: 1,
    cradleAngle: 0,
    cradleVelocity: 0,
    rockRhythm: 0.45,
    rockProgress: 0,
    cryLevel: startAct <= 2 ? 52 : 0,
    creakSide: null,
    creakTick: 0,
    scratchFlash: 0,
    act1BeatIndex: 0,
    act1Choice: null,
    act2ShadowStove: 0,
    act2ShadowBench: 0,
    act2Choice: null,
    act2DustCleared: [false, false, false],
    act2BranchJolt: 0,
    act3Progress: 0,
    act3CrossAttempts: 0,
    act3WhisperIndex: 0,
    act4Step: 'pick_log',
    act4LogDragging: false,
    act5StoveLit: false,
    act5RealityActive: false,
    act5RealityTimer: 0,
    act5HasListened: false,
    delusionsDispelled: 0,
    elapsedSeconds: 0,
  };
}

export function jumpToAct(state: GameSnapshot, act: ActId): GameSnapshot {
  const next = createInitialSnapshot('playing', act);
  next.delusionsDispelled = state.delusionsDispelled;
  next.act1Choice = state.act1Choice;
  next.act2Choice = state.act2Choice;
  next.maxExhaustion = Math.max(state.maxExhaustion, next.exhaustion);
  next.maxDelusion = Math.max(state.maxDelusion, next.delusion);
  next.elapsedSeconds = state.elapsedSeconds;
  return next;
}

export function pushCradle(state: GameSnapshot, direction: -1 | 1, strength = 0.72): GameSnapshot {
  if (state.screen !== 'playing' || state.act >= 3) {
    return state;
  }
  const nextVel = clamp(state.cradleVelocity + direction * strength, -1.8, 1.8);
  const alternatingBonus =
    (direction > 0 && state.cradleAngle < 0.25) || (direction < 0 && state.cradleAngle > -0.25)
      ? 0.14
      : -0.05;
  const nextRhythm = clamp(state.rockRhythm + alternatingBonus, 0.08, 1);
  const nextCreakSide: 'left' | 'right' = direction < 0 ? 'left' : 'right';

  return {
    ...state,
    cradleVelocity: nextVel,
    rockRhythm: nextRhythm,
    creakSide: nextCreakSide,
    creakTick: state.creakTick + 1,
    cryLevel: clamp(state.cryLevel - (alternatingBonus > 0 ? 5.5 : 0.8), 12, 100),
    rockProgress:
      state.act === 1 ? clamp(state.rockProgress + (alternatingBonus > 0 ? 13 : 4), 0, 100) : state.rockProgress,
  };
}

export function performBlink(state: GameSnapshot): GameSnapshot {
  if (state.screen !== 'playing') {
    return state;
  }
  return {
    ...state,
    blinkOpen: 1,
    exhaustion: clamp(state.exhaustion - 7, 4, 100),
  };
}

export function applyAct1Choice(state: GameSnapshot, choice: Exclude<Act1Choice, null>): GameSnapshot {
  if (state.act !== 1) {
    return state;
  }
  if (choice === 'feed') {
    const nextExhaustion = clamp(state.exhaustion + 14, 0, 100);
    const nextDelusion = clamp(state.delusion + 10, 0, 100);
    return {
      ...state,
      act1Choice: choice,
      act1BeatIndex: 2,
      cryLevel: clamp(state.cryLevel + 18, 0, 100),
      exhaustion: nextExhaustion,
      delusion: nextDelusion,
      maxExhaustion: Math.max(state.maxExhaustion, nextExhaustion),
      maxDelusion: Math.max(state.maxDelusion, nextDelusion),
      scratchFlash: 1,
      rockProgress: Math.max(state.rockProgress, 45),
    };
  }
  const nextDelusion = clamp(state.delusion + 4, 0, 100);
  return {
    ...state,
    act1Choice: choice,
    act1BeatIndex: 2,
    cryLevel: clamp(state.cryLevel - 14, 10, 100),
    rockRhythm: clamp(state.rockRhythm + 0.25, 0, 1),
    delusion: nextDelusion,
    maxDelusion: Math.max(state.maxDelusion, nextDelusion),
    rockProgress: Math.max(state.rockProgress, 65),
  };
}

export function focusShadow(
  state: GameSnapshot,
  target: 'stove' | 'bench',
  deltaProgress: number,
): GameSnapshot {
  if (state.act !== 2 || state.screen !== 'playing') {
    return state;
  }
  const prev = target === 'stove' ? state.act2ShadowStove : state.act2ShadowBench;
  if (prev >= 100) {
    return state;
  }
  const nextVal = clamp(prev + deltaProgress, 0, 100);
  const justDispelled = prev < 100 && nextVal >= 100;
  return {
    ...state,
    act2ShadowStove: target === 'stove' ? nextVal : state.act2ShadowStove,
    act2ShadowBench: target === 'bench' ? nextVal : state.act2ShadowBench,
    delusion: justDispelled ? clamp(state.delusion - 9, 10, 100) : state.delusion,
    delusionsDispelled: state.delusionsDispelled + (justDispelled ? 1 : 0),
  };
}

export function applyAct2Choice(state: GameSnapshot, choice: Exclude<Act2Choice, null>): GameSnapshot {
  if (state.act !== 2) {
    return state;
  }
  if (choice === 'cloth') {
    const nextExhaustion = clamp(state.exhaustion + 18, 0, 100);
    const nextDelusion = clamp(state.delusion + 14, 0, 100);
    return {
      ...state,
      act2Choice: choice,
      exhaustion: nextExhaustion,
      delusion: nextDelusion,
      maxExhaustion: Math.max(state.maxExhaustion, nextExhaustion),
      maxDelusion: Math.max(state.maxDelusion, nextDelusion),
      act2BranchJolt: 1,
    };
  }
  return {
    ...state,
    act2Choice: choice,
    delusion: clamp(state.delusion - 6, 12, 100),
  };
}

export function clearDustPile(state: GameSnapshot, index: 0 | 1 | 2): GameSnapshot {
  if (state.act !== 2 || state.act2Choice !== 'sweep') {
    return state;
  }
  if (state.act2DustCleared[index]) {
    return state;
  }
  const nextDust: [boolean, boolean, boolean] = [...state.act2DustCleared] as [
    boolean,
    boolean,
    boolean,
  ];
  nextDust[index] = true;
  return {
    ...state,
    act2DustCleared: nextDust,
    delusion: clamp(state.delusion - 4, 8, 100),
    cryLevel: clamp(state.cryLevel - 6, 14, 100),
  };
}

export function attemptCrossSelf(state: GameSnapshot): GameSnapshot {
  if (state.act !== 3 || state.screen !== 'playing') {
    return state;
  }
  const nextAttempts = state.act3CrossAttempts + 1;
  const nextDelusion = clamp(state.delusion + 5, 0, 100);
  return {
    ...state,
    act3CrossAttempts: nextAttempts,
    act3Progress: clamp(state.act3Progress + 16, 0, 100),
    act3WhisperIndex: nextAttempts % 4,
    delusion: nextDelusion,
    maxDelusion: Math.max(state.maxDelusion, nextDelusion),
  };
}

export function advanceAct4Step(state: GameSnapshot, expected: Act4Step): GameSnapshot {
  if (state.act !== 4 || state.screen !== 'playing' || state.act4Step !== expected) {
    return state;
  }
  const order: Act4Step[] = ['pick_log', 'lock_stove', 'find_mitya', 'done'];
  const idx = order.indexOf(expected);
  const nextStep = order[Math.min(idx + 1, order.length - 1)];
  const nextDelusion =
    nextStep === 'done' ? clamp(state.delusion + 6, 0, 100) : clamp(state.delusion + 2, 0, 100);

  return {
    ...state,
    act4Step: nextStep,
    act4LogDragging: false,
    delusion: nextDelusion,
    maxDelusion: Math.max(state.maxDelusion, nextDelusion),
  };
}

export function lightMorningStove(state: GameSnapshot): GameSnapshot {
  if (state.act !== 5 || state.screen !== 'playing') {
    return state;
  }
  return {
    ...state,
    act5StoveLit: true,
  };
}

export function triggerRealityFlash(state: GameSnapshot): GameSnapshot {
  if (state.act !== 5 || state.screen !== 'playing') {
    return state;
  }
  return {
    ...state,
    act5RealityActive: true,
    act5RealityTimer: 2.6,
    act5HasListened: true,
    maxDelusion: Math.max(state.maxDelusion, state.delusion),
  };
}

export function canAdvanceAct2(state: GameSnapshot): boolean {
  const shadowsCleared = state.act2ShadowStove >= 100 && state.act2ShadowBench >= 100;
  const choiceDone =
    state.act2Choice === 'cloth' ||
    (state.act2Choice === 'sweep' && state.act2DustCleared.every(Boolean));
  return shadowsCleared && choiceDone;
}

export function stepSimulation(state: GameSnapshot, rawDt: number): GameSnapshot {
  if (state.screen !== 'playing') {
    return state;
  }
  const dt = Math.min(Math.max(rawDt, 0), 0.05);

  let next = {
    ...state,
    elapsedSeconds: state.elapsedSeconds + dt,
    scratchFlash: Math.max(0, state.scratchFlash - dt * 1.4),
    act2BranchJolt: Math.max(0, state.act2BranchJolt - dt * 1.25),
  };

  if (next.act <= 2) {
    // Damped pendulum physics for cradle
    const spring = -next.cradleAngle * 7.8;
    const damping = -next.cradleVelocity * 1.55;
    next.cradleVelocity += (spring + damping) * dt;
    next.cradleAngle = clamp(next.cradleAngle + next.cradleVelocity * dt, -1, 1);

    // Rhythm decay + exhaustion rise
    const rhythmDecay = next.act === 1 ? 0.055 : 0.065;
    next.rockRhythm = clamp(next.rockRhythm - rhythmDecay * dt, 0.05, 1);

    const cryDelta = next.rockRhythm > 0.55 ? -4.5 : 6.2;
    next.cryLevel = clamp(next.cryLevel + cryDelta * dt, 10, 100);

    const exRate = 1.65 + (next.cryLevel / 100) * 1.35;
    next.exhaustion = clamp(next.exhaustion + exRate * dt, 0, 100);

    const eyelidDrain = 0.028 + (next.exhaustion / 100) * 0.095;
    next.blinkOpen = clamp(next.blinkOpen - eyelidDrain * dt, 0.16, 1);

    const delRate = (next.exhaustion > 55 ? 1.8 : 0.55) + (next.cryLevel > 75 ? 0.9 : 0);
    next.delusion = clamp(next.delusion + delRate * dt, 0, 100);
  } else if (next.act === 3) {
    next.act3Progress = clamp(next.act3Progress + 7.5 * dt, 0, 100);
    next.cryLevel = clamp(65 - next.act3Progress * 0.72, 0, 100);
    next.exhaustion = clamp(next.exhaustion + 1.8 * dt, 0, 100);
    next.blinkOpen = clamp(0.76 - next.act3Progress * 0.0038, 0.34, 0.85);
    const whisperStep = Math.floor(next.act3Progress / 24);
    next.act3WhisperIndex = clamp(whisperStep, 0, 3);
  } else if (next.act === 4) {
    next.blinkOpen = clamp(next.blinkOpen + 0.4 * dt, 0.75, 1);
  } else if (next.act === 5) {
    next.blinkOpen = 1;
    if (next.act5RealityActive) {
      next.act5RealityTimer = Math.max(0, next.act5RealityTimer - dt);
      if (next.act5RealityTimer <= 0) {
        next.act5RealityActive = false;
      }
    }
  }

  next.maxExhaustion = Math.max(next.maxExhaustion, next.exhaustion);
  next.maxDelusion = Math.max(next.maxDelusion, next.delusion);
  return next;
}

export function getEpilogueEndingLabel(state: GameSnapshot): {
  title: string;
  summary: string;
} {
  if (state.act5HasListened && state.delusionsDispelled >= 2) {
    return {
      title: 'Прозрение сквозь морок',
      summary: 'Вы разоблачили все ночные тени и услышали правду за железной заслонкой — но утро уже не повернуть вспять.',
    };
  }
  if (state.act5HasListened) {
    return {
      title: 'Ветер в трубе',
      summary: 'На одно мгновение наваждение спало, открыв чурбак в зыбке и дым из печи. Но тишина оказалась сильнее.',
    };
  }
  return {
    title: 'Сладкий сон',
    summary: 'Марья осталась в тёплом золоте утра, убаюкивая холодное полено под тулупом.',
  };
}
