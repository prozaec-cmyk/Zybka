import { useState } from 'react';
import { ART_ASSETS } from '../../game/assets';
import type { GameSnapshot } from '../../game/engine';
import { ACT3_BEATS, ACT3_WHISPERS } from '../../game/story';

interface Act3StageProps {
  state: GameSnapshot;
  onCrossAttempt: () => void;
  onAdvanceAct: () => void;
}

const DODGE_OFFSETS = [
  { x: 0, y: 0 },
  { x: 46, y: -22 },
  { x: -52, y: 18 },
  { x: 32, y: 28 },
  { x: -34, y: -26 },
];

export function Act3Stage({ state, onCrossAttempt, onAdvanceAct }: Act3StageProps) {
  const [dodgeIdx, setDodgeIdx] = useState(0);
  const progress = Math.round(state.act3Progress);
  const beatIndex = Math.min(ACT3_BEATS.length - 1, Math.floor(state.act3Progress / 26));
  const whisper = ACT3_WHISPERS[state.act3WhisperIndex % ACT3_WHISPERS.length];
  const offset = DODGE_OFFSETS[dodgeIdx % DODGE_OFFSETS.length];
  const canAwake = state.act3Progress >= 75 || state.act3CrossAttempts >= 3;

  const handleEvade = () => {
    setDodgeIdx((prev) => prev + 1);
    onCrossAttempt();
  };

  return (
    <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center gap-10 px-4 pt-24 pb-12 sm:px-6 lg:flex-row lg:items-center lg:gap-14">
      {/* Breaking the Frame centerpiece: Droma erupts above and below the comic border */}
      <div className="relative mx-auto flex h-[390px] w-full max-w-[380px] shrink-0 items-center justify-center sm:h-[460px] lg:w-[42%]">
        {/* Shorter outer comic border so tall portrait breaks cleanly top & bottom */}
        <div
          aria-hidden="true"
          className="woodcut-frame-droma absolute -inset-x-5 inset-y-10 border-[#8f968b]/50 bg-[#141a15]"
        />

        {/* Centered portrait extending cleanly beyond top & bottom borders */}
        <div className="woodcut-frame-droma relative z-20 h-full w-auto max-w-[92%] overflow-hidden shadow-[0_28px_64px_rgba(0,0,0,0.92)]">
          <img
            src={ART_ASSETS.act3Drema}
            alt="Бабушка Дрёма, переступающая через границу кадра"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-top"
          />
        </div>

        {/* Heartbeat stamp positioned clearly outside upper-left edge */}
        <div
          aria-hidden="true"
          className="animate-heartbeat font-woodcut pointer-events-none absolute -left-2 -top-7 z-30 -rotate-6 text-2xl text-[#b4c2af] drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)] sm:-left-10 sm:-top-4 sm:text-3xl"
        >
          Тук-тук…
        </div>
      </div>

      {/* Narrative paralysis panel */}
      <aside className="ink-panel-moss relative z-30 flex w-full flex-col justify-between gap-5 px-6 py-7 text-[#dce3d9] sm:px-7 lg:flex-1">
        <div>
          <div className="font-heading text-xs tracking-[0.18em] text-[#8fa48d] uppercase">
            Акт III · Сонный паралич
          </div>
          <p className="font-heading mt-3 text-2xl italic leading-snug text-[#b4c2af]">
            «{whisper}»
          </p>
          <p className="mt-4 font-body text-[15px] leading-relaxed text-[#dce3d9]/92">
            {ACT3_BEATS[beatIndex]}
          </p>
          <div className="mt-4 h-1.5 w-full overflow-hidden bg-white/10">
            <div
              className="h-full bg-[#6f8e70] transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-[#98a694]">
            {state.act3CrossAttempts === 0
              ? 'Крик Мити затихает. Руки словно деревянные.'
              : `Попытки поднять руку: ${state.act3CrossAttempts} · тело не слушается`}
          </p>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#8f968b]/25 pt-4">
          <div className="flex min-h-[54px] items-center justify-center overflow-visible">
            <button
              type="button"
              onMouseEnter={() => {
                if (!canAwake) {
                  setDodgeIdx((prev) => prev + 1);
                }
              }}
              onClick={handleEvade}
              style={{
                transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
              }}
              className="cursor-not-allowed border border-[#8f968b]/45 bg-[#1b221c]/90 px-6 py-2.5 text-sm text-[#a6b2a2] transition-transform duration-200"
            >
              Перекреститься
            </button>
          </div>

          {canAwake ? (
            <button
              type="button"
              onClick={onAdvanceAct}
              className="w-full cursor-pointer border border-[#b4c2af] bg-[#4d5d4e] px-5 py-3 text-sm font-semibold text-[#f1f5ef] transition-colors hover:bg-[#5e705f]"
            >
              Очнуться в ледяной тишине →
            </button>
          ) : (
            <p className="text-center text-xs text-[#8f968b]">
              Попробуй поднять руку… пока Дрёма не закончит.
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
