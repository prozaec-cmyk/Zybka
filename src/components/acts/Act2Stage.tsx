import { Eye, Flame } from 'lucide-react';
import { ART_ASSETS } from '../../game/assets';
import { canAdvanceAct2, type GameSnapshot } from '../../game/engine';
import {
  ACT2_BEATS,
  ACT2_CHOICE_CLOTH_RESULT,
  ACT2_CHOICE_SWEEP_RESULT,
  ACT2_SHADOW_BENCH_ILLUSION,
  ACT2_SHADOW_BENCH_REALITY,
  ACT2_SHADOW_STOVE_ILLUSION,
  ACT2_SHADOW_STOVE_REALITY,
} from '../../game/story';

interface Act2StageProps {
  state: GameSnapshot;
  onFocusShadow: (target: 'stove' | 'bench', amount: number) => void;
  onBlink: () => void;
  onChoice: (choice: 'cloth' | 'sweep') => void;
  onSweepPile: (idx: 0 | 1 | 2) => void;
  onAdvanceAct: () => void;
}

export function Act2Stage({
  state,
  onFocusShadow,
  onBlink,
  onChoice,
  onSweepPile,
  onAdvanceAct,
}: Act2StageProps) {
  const stoveClear = state.act2ShadowStove >= 100;
  const benchClear = state.act2ShadowBench >= 100;
  const readyNext = canAdvanceAct2(state);
  const dustCount = state.act2DustCleared.filter(Boolean).length;

  return (
    <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center gap-5 px-4 pt-24 pb-10 sm:px-6 lg:flex-row lg:items-center lg:gap-7">
      {/* Multi-panel woodcut window + shadow hotspots */}
      <div className="relative w-full lg:w-[63%]">
        <div
          className={`woodcut-frame relative aspect-[16/9] w-full overflow-hidden bg-[#14100c] transition-transform duration-150 ${
            state.act2BranchJolt > 0.15 ? 'translate-x-1.5 -rotate-1' : ''
          }`}
        >
          <img
            src={ART_ASSETS.act2Window}
            alt="Окно с еловой веткой, печь с тенью руки и веник под лавкой"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0f0d0a]/65 via-transparent to-[#0f0d0a]/25" />

          {/* Branch scratch stamp */}
          <div
            aria-hidden="true"
            className="font-woodcut pointer-events-none absolute left-[8%] top-[14%] -rotate-6 text-2xl text-[#d7e2ec] drop-shadow-[0_4px_10px_rgba(0,0,0,0.95)] sm:text-4xl"
          >
            Тр-р-р…
          </div>

          {/* Interactive Lampada Focus Hotspot 1: Stove mouth / Bony hand -> Oven fork */}
          <button
            type="button"
            onClick={() => onFocusShadow('stove', 50)}
            aria-label={stoveClear ? 'Ухват у печи разоблачён' : 'Светить лампадой на руку в печи'}
            className={`absolute left-[56%] top-[14%] flex cursor-pointer items-center gap-1.5 border px-2.5 py-1.5 text-xs transition-all duration-150 ${
              stoveClear
                ? 'border-[#d4943e]/80 bg-[#0f0d0a]/90 text-[#d4943e]'
                : 'border-[#e6d7be]/80 bg-[#0f0d0a]/88 text-[#f0e3cc] hover:border-[#d4943e] hover:bg-[#1f1912]'
            }`}
          >
            <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">
              {stoveClear ? 'Ухват' : `Печь · ${Math.round(state.act2ShadowStove)}%`}
            </span>
          </button>

          {/* Interactive Lampada Focus Hotspot 2: Under bench / Shaggy head -> Broom */}
          <button
            type="button"
            onClick={() => onFocusShadow('bench', 50)}
            aria-label={benchClear ? 'Веник под лавкой разоблачён' : 'Светить лампадой под лавку'}
            className={`absolute bottom-[8%] right-[6%] flex cursor-pointer items-center gap-1.5 border px-2.5 py-1.5 text-xs transition-all duration-150 ${
              benchClear
                ? 'border-[#d4943e]/80 bg-[#0f0d0a]/90 text-[#d4943e]'
                : 'border-[#e6d7be]/80 bg-[#0f0d0a]/88 text-[#f0e3cc] hover:border-[#d4943e] hover:bg-[#1f1912]'
            }`}
          >
            <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">
              {benchClear ? 'Веник' : `Лавка · ${Math.round(state.act2ShadowBench)}%`}
            </span>
          </button>
        </div>

        {/* Lower mini-panel strip: Shadow clarity status + Blink */}
        <div className="ink-panel-dark mt-3 flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="text-xs text-[#b8a487]">
            Нажми дважды на тени <span className="text-[#e6d7be]">«Печь»</span> и{' '}
            <span className="text-[#e6d7be]">«Лавка»</span>, чтобы осветить углы лампадой.
          </div>

          <button
            type="button"
            onClick={onBlink}
            className="flex cursor-pointer items-center gap-2 border border-[#d4943e]/55 px-3.5 py-2 text-xs text-[#d4943e] transition-colors hover:bg-[#d4943e]/15 whitespace-nowrap"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Моргнуть
          </button>
        </div>
      </div>

      {/* Narrative & branch choices */}
      <aside className="ink-panel-dark flex w-full flex-col justify-between gap-5 px-5 py-6 sm:px-7 lg:w-[37%]">
        <div className="space-y-3">
          <div className="font-heading text-xs tracking-[0.18em] text-[#d4943e] uppercase">
            Акт II · Тени в углах
          </div>
          <p className="font-body text-[15px] leading-relaxed text-[#e6d7be]">
            {state.act2Choice === 'cloth'
              ? ACT2_CHOICE_CLOTH_RESULT
              : state.act2Choice === 'sweep'
                ? ACT2_CHOICE_SWEEP_RESULT
                : ACT2_BEATS[0]}
          </p>

          {!state.act2Choice && (
            <p className="font-body text-sm leading-relaxed text-[#b8a487]">{ACT2_BEATS[1]}</p>
          )}

          {/* Dispelled vs illusion clues */}
          <div className="space-y-2 border-t border-[#e6d7be]/15 pt-3 text-xs leading-relaxed">
            <p className={stoveClear ? 'text-[#d4943e]' : 'text-[#cbb99d]'}>
              {stoveClear ? ACT2_SHADOW_STOVE_REALITY : ACT2_SHADOW_STOVE_ILLUSION}
            </p>
            <p className={benchClear ? 'text-[#d4943e]' : 'text-[#cbb99d]'}>
              {benchClear ? ACT2_SHADOW_BENCH_REALITY : ACT2_SHADOW_BENCH_ILLUSION}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#e6d7be]/15 pt-4">
          {!state.act2Choice ? (
            <>
              <button
                type="button"
                onClick={() => onChoice('cloth')}
                className="w-full cursor-pointer border border-[#e6d7be]/30 px-4 py-2.5 text-left text-sm text-[#e6d7be] transition-colors hover:border-[#a33b32] hover:bg-[#a33b32]/15"
              >
                Выйти в сени за пелёнкой
              </button>
              <button
                type="button"
                onClick={() => onChoice('sweep')}
                className="w-full cursor-pointer border border-[#d4943e]/55 px-4 py-2.5 text-left text-sm text-[#e6d7be] transition-colors hover:bg-[#d4943e]/18"
              >
                Вымести сор из избы
              </button>
            </>
          ) : state.act2Choice === 'sweep' && dustCount < 3 ? (
            <div className="space-y-2">
              <p className="text-xs text-[#d4943e]">Смети сор у порогов ({dustCount}/3):</p>
              <div className="grid grid-cols-3 gap-2">
                {(['У печи', 'Под лавкой', 'У двери'] as const).map((label, i) => {
                  const idx = i as 0 | 1 | 2;
                  const cleared = state.act2DustCleared[idx];
                  return (
                    <button
                      key={label}
                      type="button"
                      disabled={cleared}
                      onClick={() => onSweepPile(idx)}
                      className={`border px-2 py-2.5 text-xs transition-colors ${
                        cleared
                          ? 'border-[#d4943e]/35 bg-[#d4943e]/10 text-[#d4943e]'
                          : 'cursor-pointer border-[#e6d7be]/35 bg-[#1b1611] text-[#e6d7be] hover:border-[#d4943e]'
                      }`}
                    >
                      {cleared ? 'Чисто' : label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {readyNext ? (
            <button
              type="button"
              onClick={onAdvanceAct}
              className="mt-1 w-full cursor-pointer border border-[#d4943e] bg-[#d4943e] px-5 py-3 text-sm font-semibold text-[#120e0a] transition-colors hover:bg-[#e5a852]"
            >
              Дальше · Сонный паралич →
            </button>
          ) : (
            <p className="text-xs text-[#b8a487]">
              {!stoveClear || !benchClear
                ? 'Сперва освети обе тени на картине.'
                : 'Заверши выбранное действие.'}
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
