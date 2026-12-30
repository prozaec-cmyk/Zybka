import { Eye } from 'lucide-react';
import { ART_ASSETS } from '../../game/assets';
import type { GameSnapshot } from '../../game/engine';
import {
  ACT1_BEATS,
  ACT1_CHOICE_FEED_RESULT,
  ACT1_CHOICE_LULLABY_RESULT,
} from '../../game/story';

interface Act1StageProps {
  state: GameSnapshot;
  pointer: { x: number; y: number };
  onRock: (dir: -1 | 1) => void;
  onBlink: () => void;
  onChoice: (choice: 'feed' | 'lullaby') => void;
  onAdvanceAct: () => void;
}

export function Act1Stage({
  state,
  pointer,
  onRock,
  onBlink,
  onChoice,
  onAdvanceAct,
}: Act1StageProps) {
  const px = (pointer.x - 0.5) * -12;
  const py = (pointer.y - 0.5) * -8;
  const tilt = state.cradleAngle * 2.2;
  const progress = Math.round(state.rockProgress);
  const canProceed = state.act1Choice !== null && state.rockProgress >= 65;

  const beatText =
    state.act1Choice === 'feed'
      ? ACT1_CHOICE_FEED_RESULT
      : state.act1Choice === 'lullaby'
        ? ACT1_CHOICE_LULLABY_RESULT
        : state.rockProgress >= 45
          ? ACT1_BEATS[2]
          : state.rockProgress >= 20
            ? ACT1_BEATS[1]
            : ACT1_BEATS[0];

  return (
    <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center gap-5 px-4 pt-24 pb-10 sm:px-6 lg:flex-row lg:items-center lg:gap-7">
      {/* Main comic panel with rocking parallax */}
      <div className="relative w-full lg:w-[62%]">
        <div
          className="woodcut-frame relative aspect-[16/9] w-full overflow-hidden bg-[#14100c] transition-transform duration-100 ease-out"
          style={{
            transform: `translate3d(${(px * 0.6).toFixed(1)}px, ${(py * 0.6).toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`,
          }}
        >
          <img
            src={ART_ASSETS.act1Cradle}
            alt="Ночная изба и подвесная зыбка под жёлтым светом лампады"
            referrerPolicy="no-referrer"
            className="h-full w-full scale-[1.06] object-cover object-left"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0f0d0a]/75 via-transparent to-[#0f0d0a]/25" />

          {/* Woodcut-styled onomatopoeia stamps synchronized to rocking */}
          {state.creakSide === 'left' && (
            <div
              key={`l-${state.creakTick}`}
              aria-hidden="true"
              className="animate-creak-left font-woodcut pointer-events-none absolute left-[12%] top-[22%] text-3xl text-[#e6d7be] drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)] sm:text-5xl"
            >
              Скрр…
            </div>
          )}
          {state.creakSide === 'right' && (
            <div
              key={`r-${state.creakTick}`}
              aria-hidden="true"
              className="animate-creak-right font-woodcut pointer-events-none absolute right-[14%] top-[28%] text-3xl text-[#d4943e] drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)] sm:text-5xl"
            >
              …крря!
            </div>
          )}

          {/* Subtle cry tension bar inside bottom frame */}
          <div className="absolute inset-x-4 bottom-3 flex items-center justify-between gap-3 text-xs text-[#e6d7be]/90">
            <span className="font-heading text-base italic tracking-wide">
              {state.cryLevel > 72
                ? 'Митя заходится криком'
                : state.cryLevel > 40
                  ? 'Крик не утихает'
                  : 'На миг тише…'}
            </span>
            <span className="tabular-nums opacity-85">Ход зыбки: {progress}%</span>
          </div>
        </div>

        {/* Tactile rocking rhythm controls directly under the panel */}
        <div className="ink-panel-dark mt-3 flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onRock(-1)}
              className="cursor-pointer border border-[#e6d7be]/35 bg-[#1b1611] px-4 py-2 text-sm text-[#e6d7be] transition-colors hover:border-[#d4943e] hover:bg-[#2a2117] whitespace-nowrap"
            >
              ← К себе (A)
            </button>
            <button
              type="button"
              onClick={() => onRock(1)}
              className="cursor-pointer border border-[#e6d7be]/35 bg-[#1b1611] px-4 py-2 text-sm text-[#e6d7be] transition-colors hover:border-[#d4943e] hover:bg-[#2a2117] whitespace-nowrap"
            >
              От себя (D) →
            </button>
          </div>

          <button
            type="button"
            onClick={onBlink}
            className={`flex cursor-pointer items-center gap-2 border px-4 py-2 text-sm transition-colors whitespace-nowrap ${
              state.blinkOpen < 0.65
                ? 'border-[#d4943e] bg-[#d4943e] font-semibold text-[#120e0a]'
                : 'border-[#d4943e]/55 text-[#d4943e] hover:bg-[#d4943e]/15'
            }`}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Моргнуть (Пробел)
          </button>
        </div>

        {/* Visual swing meter bar */}
        <div className="mt-2 h-1.5 w-full overflow-hidden bg-white/10">
          <div
            className="h-full bg-[#d4943e] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Narrative comic caption column */}
      <aside className="ink-panel-dark flex w-full flex-col justify-between gap-5 px-5 py-6 sm:px-7 lg:w-[38%]">
        <div>
          <div className="font-heading text-xs tracking-[0.18em] text-[#d4943e] uppercase">
            Акт I · Пятая ночь
          </div>
          <p className="mt-3 font-body text-[15px] leading-relaxed text-[#e6d7be]">
            {beatText}
          </p>
          {state.blinkOpen < 0.6 && (
            <p className="mt-3 text-xs italic text-[#d4943e]">
              Веки слипаются — нажми «Моргнуть» или Пробел.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#e6d7be]/15 pt-4">
          {state.act1Choice === null ? (
            <>
              <p className="text-xs text-[#b8a487]">Как успокоить Митю?</p>
              <button
                type="button"
                onClick={() => onChoice('feed')}
                className="w-full cursor-pointer border border-[#e6d7be]/30 px-4 py-2.5 text-left text-sm text-[#e6d7be] transition-colors hover:border-[#a33b32] hover:bg-[#a33b32]/15"
              >
                Приложить к груди
              </button>
              <button
                type="button"
                onClick={() => onChoice('lullaby')}
                className="w-full cursor-pointer border border-[#d4943e]/55 px-4 py-2.5 text-left text-sm text-[#e6d7be] transition-colors hover:bg-[#d4943e]/18"
              >
                Тянуть колыбельную: «У-у-у… А-а-а…»
              </button>
            </>
          ) : canProceed ? (
            <button
              type="button"
              onClick={onAdvanceAct}
              className="w-full cursor-pointer border border-[#d4943e] bg-[#d4943e] px-5 py-3 text-sm font-semibold text-[#120e0a] transition-colors hover:bg-[#e5a852]"
            >
              Дальше · Ноябрьский ветер →
            </button>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-[#d4943e]">
                Качай зыбку ещё немного ({progress}% / 65%), чтобы дотянуть до полуночи.
              </p>
              <button
                type="button"
                onClick={() => onRock(state.creakSide === 'left' ? 1 : -1)}
                className="w-full cursor-pointer border border-[#d4943e]/60 px-4 py-2.5 text-sm text-[#d4943e] transition-colors hover:bg-[#d4943e]/15"
              >
                Качнуть зыбку
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
