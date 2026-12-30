import { useCallback, useEffect, useRef, useState } from 'react';
import { ActSelectModal } from './components/ActSelectModal';
import { Act1Stage } from './components/acts/Act1Stage';
import { Act2Stage } from './components/acts/Act2Stage';
import { Act3Stage } from './components/acts/Act3Stage';
import { Act4Stage } from './components/acts/Act4Stage';
import { Act5Stage } from './components/acts/Act5Stage';
import { AtmosphereCanvas } from './components/AtmosphereCanvas';
import { DiegeticHud } from './components/DiegeticHud';
import { EpilogueModal } from './components/EpilogueModal';
import { PauseModal } from './components/PauseModal';
import { TitleScreen } from './components/TitleScreen';
import { zybkaAudio } from './game/audio';
import {
  advanceAct4Step,
  applyAct1Choice,
  applyAct2Choice,
  attemptCrossSelf,
  clearDustPile,
  createInitialSnapshot,
  focusShadow,
  jumpToAct,
  lightMorningStove,
  performBlink,
  pushCradle,
  stepSimulation,
  triggerRealityFlash,
  type Act4Step,
  type GameSnapshot,
} from './game/engine';
import type { ActId } from './game/story';

function shouldAutostart(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const [state, setState] = useState<GameSnapshot>(() =>
    shouldAutostart() ? createInitialSnapshot('playing', 1) : createInitialSnapshot('title', 1),
  );
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [pointer, setPointer] = useState({ x: 0.5, y: 0.5 });

  // High-frequency refs synced to isolated AtmosphereCanvas
  const exhaustionRef = useRef(state.exhaustion);
  const blinkOpenRef = useRef(state.blinkOpen);
  const scratchFlashRef = useRef(state.scratchFlash);
  const realityActiveRef = useRef(state.act5RealityActive);
  const pointerRef = useRef({ x: 0.5, y: 0.5 });

  exhaustionRef.current = state.exhaustion;
  blinkOpenRef.current = state.blinkOpen;
  scratchFlashRef.current = state.scratchFlash;
  realityActiveRef.current = state.act5RealityActive;

  // Keep body data-state in sync for accessibility & verification
  useEffect(() => {
    document.body.dataset.state = state.screen;
  }, [state.screen]);

  // Unlock audio on first interaction & cleanup on unmount
  useEffect(() => {
    return () => {
      zybkaAudio.destroy();
    };
  }, []);

  // Track pointer globally for parallax & lampada spotlight cone (throttled)
  useEffect(() => {
    let lastPtrUpdate = 0;
    const handleMove = (e: PointerEvent) => {
      const x = Math.max(0, Math.min(1, e.clientX / Math.max(1, window.innerWidth)));
      const y = Math.max(0, Math.min(1, e.clientY / Math.max(1, window.innerHeight)));
      pointerRef.current.x = x;
      pointerRef.current.y = y;
      const now = performance.now();
      if (now - lastPtrUpdate > 65) {
        lastPtrUpdate = now;
        setPointer({ x, y });
      }
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, []);

  // Clamped simulation loop (interval-backed so React reconciles calmly at ~8Hz)
  useEffect(() => {
    if (state.screen !== 'playing') {
      return;
    }
    const id = window.setInterval(() => {
      setState((prev) => {
        const next = stepSimulation(stepSimulation(prev, 0.05), 0.05);
        zybkaAudio.updateAtmosphere(next.act, next.exhaustion);
        return next;
      });
    }, 120);
    return () => window.clearInterval(id);
  }, [state.screen]);

  // Act III ambient heartbeat loop
  useEffect(() => {
    if (state.screen !== 'playing' || state.act !== 3) {
      return;
    }
    const id = window.setInterval(() => {
      zybkaAudio.playHeartbeat();
    }, 1500);
    return () => window.clearInterval(id);
  }, [state.screen, state.act]);

  // Handlers
  const handleStart = useCallback(() => {
    zybkaAudio.unlock();
    setChaptersOpen(false);
    setState(createInitialSnapshot('playing', 1));
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, []);

  const handleRestart = useCallback(() => {
    zybkaAudio.unlock();
    setChaptersOpen(false);
    setState(createInitialSnapshot('playing', 1));
  }, []);

  const handleTitle = useCallback(() => {
    setChaptersOpen(false);
    setState(createInitialSnapshot('title', 1));
  }, []);

  const handleTogglePause = useCallback(() => {
    setState((prev) => {
      if (prev.screen === 'playing') {
        return { ...prev, screen: 'paused' };
      }
      if (prev.screen === 'paused') {
        return { ...prev, screen: 'playing' };
      }
      return prev;
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    zybkaAudio.unlock();
    setMuted((prev) => {
      const next = !prev;
      zybkaAudio.setMuted(next);
      return next;
    });
  }, []);

  const handleSelectAct = useCallback((act: ActId) => {
    zybkaAudio.unlock();
    setChaptersOpen(false);
    setState((prev) => jumpToAct(prev, act));
  }, []);

  const handleRock = useCallback((dir: -1 | 1) => {
    zybkaAudio.unlock();
    setState((prev) => {
      const next = pushCradle(prev, dir);
      zybkaAudio.playCreak(dir, next.exhaustion);
      return next;
    });
  }, []);

  const handleBlink = useCallback(() => {
    zybkaAudio.unlock();
    setState((prev) => performBlink(prev));
  }, []);

  const handleAct1Choice = useCallback((choice: 'feed' | 'lullaby') => {
    zybkaAudio.unlock();
    setState((prev) => applyAct1Choice(prev, choice));
    if (choice === 'feed') {
      zybkaAudio.playBranchScratch();
    } else {
      zybkaAudio.playCreak(1, 20);
    }
  }, []);

  const handleFocusShadow = useCallback((target: 'stove' | 'bench', amount: number) => {
    zybkaAudio.unlock();
    zybkaAudio.playSweep();
    setState((prev) => focusShadow(prev, target, amount));
  }, []);

  const handleAct2Choice = useCallback((choice: 'cloth' | 'sweep') => {
    zybkaAudio.unlock();
    if (choice === 'cloth') {
      zybkaAudio.playBranchScratch();
    } else {
      zybkaAudio.playSweep();
    }
    setState((prev) => applyAct2Choice(prev, choice));
  }, []);

  const handleSweepPile = useCallback((idx: 0 | 1 | 2) => {
    zybkaAudio.unlock();
    zybkaAudio.playSweep();
    setState((prev) => clearDustPile(prev, idx));
  }, []);

  const handleCrossAttempt = useCallback(() => {
    zybkaAudio.unlock();
    setState((prev) => {
      const next = attemptCrossSelf(prev);
      zybkaAudio.playWhisper(next.act3CrossAttempts % 2 === 0 ? -1 : 1);
      return next;
    });
  }, []);

  const handleAct4Step = useCallback((step: Act4Step) => {
    zybkaAudio.unlock();
    if (step === 'lock_stove') {
      zybkaAudio.playIronClang();
    } else {
      zybkaAudio.playSweep();
    }
    setState((prev) => advanceAct4Step(prev, step));
  }, []);

  const handleLightMorningStove = useCallback(() => {
    zybkaAudio.unlock();
    zybkaAudio.playSweep();
    setState((prev) => lightMorningStove(prev));
  }, []);

  const handleListen = useCallback(() => {
    zybkaAudio.unlock();
    zybkaAudio.playStoveCryIllusion();
    setState((prev) => triggerRealityFlash(prev));
  }, []);

  const handleFinish = useCallback(() => {
    setState((prev) => ({ ...prev, screen: 'gameover', act5RealityActive: false }));
  }, []);

  // Unified keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'm' || e.key === 'M' || e.key === 'ь' || e.key === 'Ь') {
        handleToggleMute();
        return;
      }

      if (chaptersOpen) {
        if (e.key === 'Escape') {
          setChaptersOpen(false);
        }
        return;
      }

      if (state.screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStart();
        }
        return;
      }

      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P' || e.key === 'з' || e.key === 'З') {
        if (state.screen === 'playing' || state.screen === 'paused') {
          e.preventDefault();
          handleTogglePause();
        }
        return;
      }

      if (state.screen !== 'playing') {
        return;
      }

      if (e.key === 'r' || e.key === 'R' || e.key === 'к' || e.key === 'К') {
        handleRestart();
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        handleBlink();
      } else if (state.act <= 2 && (e.key === 'a' || e.key === 'A' || e.key === 'ф' || e.key === 'ArrowLeft')) {
        handleRock(-1);
      } else if (state.act <= 2 && (e.key === 'd' || e.key === 'D' || e.key === 'в' || e.key === 'ArrowRight')) {
        handleRock(1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    chaptersOpen,
    state.screen,
    state.act,
    handleStart,
    handleRestart,
    handleToggleMute,
    handleTogglePause,
    handleBlink,
    handleRock,
  ]);

  // Act-driven background atmosphere colors (GDD color dramaturgy)
  const bgClass =
    state.screen === 'title'
      ? 'bg-[#0f0d0a]'
      : state.act === 5 && !state.act5RealityActive
        ? 'bg-[#efe6d2]'
        : state.act === 3
          ? 'bg-[#111712]'
          : state.act === 4
            ? 'bg-[#11161d]'
            : 'bg-[#0f0d0a]';

  return (
    <div className={`relative min-h-screen w-full transition-colors duration-700 ${bgClass}`}>
      <AtmosphereCanvas
        act={state.act}
        screen={state.screen}
        exhaustionRef={exhaustionRef}
        blinkOpenRef={blinkOpenRef}
        scratchFlashRef={scratchFlashRef}
        realityActiveRef={realityActiveRef}
        pointerRef={pointerRef}
      />

      {state.screen === 'title' && (
        <TitleScreen
          pointer={pointer}
          onStart={handleStart}
          onOpenChapters={() => setChaptersOpen(true)}
        />
      )}

      {state.screen !== 'title' && (
        <>
          <DiegeticHud
            state={state}
            muted={muted}
            onToggleMute={handleToggleMute}
            onPause={handleTogglePause}
            onRestart={handleRestart}
          />

          <main className="relative z-10 w-full">
            {state.act === 1 && (
              <Act1Stage
                state={state}
                pointer={pointer}
                onRock={handleRock}
                onBlink={handleBlink}
                onChoice={handleAct1Choice}
                onAdvanceAct={() => handleSelectAct(2)}
              />
            )}

            {state.act === 2 && (
              <Act2Stage
                state={state}
                onFocusShadow={handleFocusShadow}
                onBlink={handleBlink}
                onChoice={handleAct2Choice}
                onSweepPile={handleSweepPile}
                onAdvanceAct={() => handleSelectAct(3)}
              />
            )}

            {state.act === 3 && (
              <Act3Stage
                state={state}
                onCrossAttempt={handleCrossAttempt}
                onAdvanceAct={() => handleSelectAct(4)}
              />
            )}

            {state.act === 4 && (
              <Act4Stage
                state={state}
                onPerformStep={handleAct4Step}
                onAdvanceAct={() => handleSelectAct(5)}
              />
            )}

            {state.act === 5 && (
              <Act5Stage
                state={state}
                onLightStove={handleLightMorningStove}
                onListen={handleListen}
                onFinish={handleFinish}
              />
            )}
          </main>
        </>
      )}

      {state.screen === 'paused' && !chaptersOpen && (
        <PauseModal
          onResume={handleTogglePause}
          onOpenChapters={() => setChaptersOpen(true)}
          onRestart={handleRestart}
          onTitle={handleTitle}
        />
      )}

      {chaptersOpen && (
        <ActSelectModal
          currentAct={state.act}
          onSelectAct={handleSelectAct}
          onClose={() => setChaptersOpen(false)}
        />
      )}

      {state.screen === 'gameover' && (
        <EpilogueModal state={state} onRestart={handleRestart} onTitle={handleTitle} />
      )}
    </div>
  );
}
