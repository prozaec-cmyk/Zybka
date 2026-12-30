import { useState } from 'react';
import { ART_ASSETS } from '../../game/assets';
import type { Act4Step, GameSnapshot } from '../../game/engine';
import { ACT4_BEATS, ACT4_STEP_TEXT } from '../../game/story';

interface Act4StageProps {
  state: GameSnapshot;
  onPerformStep: (step: Act4Step) => void;
  onAdvanceAct: () => void;
}

export function Act4Stage({ state, onPerformStep, onAdvanceAct }: Act4StageProps) {
  const [dragHover, setDragHover] = useState(false);

  const stepMessage =
    state.act4Step === 'pick_log'
      ? ACT4_BEATS[0]
      : state.act4Step === 'lock_stove'
        ? ACT4_STEP_TEXT.logMoved
        : state.act4Step === 'find_mitya'
          ? ACT4_STEP_TEXT.potLocked
          : ACT4_STEP_TEXT.mityaReturned;

  return (
    <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center gap-5 px-4 pt-24 pb-10 sm:px-6 lg:flex-row lg:items-center lg:gap-7">
      {/* Cold slate-blue changeling panel + interactive drop zone */}
      <div className="relative w-full lg:w-[56%]">
        <div className="woodcut-frame-cold relative aspect-[4/3] w-full overflow-hidden bg-[#14191f]">
          <img
            src={ART_ASSETS.act4Changeling}
            alt="Кривое полено с лишайником и смоляными сучками в пелёнках вместо Мити"
            referrerPolicy="no-referrer"
            className={`h-full w-full object-cover transition-all duration-500 ${
              state.act4Step === 'pick_log'
                ? 'brightness-100 saturate-100'
                : 'brightness-75 saturate-50'
            }`}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0f141a]/80 via-transparent to-[#3a1210]/20" />

          {/* Draggable / tactile token for the changeling log */}
          {state.act4Step === 'pick_log' && (
            <button
              type="button"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', 'changeling');
              }}
              onClick={() => onPerformStep('pick_log')}
              className="absolute bottom-11 left-1/2 -translate-x-1/2 cursor-grab border-2 border-[#a83e38] bg-[#14191f]/92 px-5 py-2.5 text-sm font-semibold text-[#e6d7be] shadow-[0_12px_32px_rgba(0,0,0,0.85)] transition-colors hover:bg-[#8f2d28] active:cursor-grabbing whitespace-nowrap"
            >
              Схватить «подменыш»
            </button>
          )}

          <div className="absolute inset-x-0 bottom-0 bg-[#0d1217]/88 px-4 py-2 text-xs text-[#c9d1d9]">
            {state.act4Step === 'pick_log'
              ? 'Перетащи полено в печь (или нажми кнопку)'
              : state.act4Step === 'lock_stove'
                ? 'Чурбак внутри. Запри заслонку!'
                : state.act4Step === 'find_mitya'
                  ? 'Печь заперта чугунком.'
                  : 'Митя снова в зыбке под тулупом.'}
          </div>
        </div>
      </div>

      {/* Right ritual panel: Stove drop target + sequential tactile buttons */}
      <aside className="ink-panel-cold flex w-full flex-col justify-between gap-5 px-5 py-6 text-[#d2dde8] sm:px-7 lg:w-[44%]">
        <div className="space-y-3">
          <div className="font-heading text-xs tracking-[0.18em] text-[#c46a64] uppercase">
            Акт IV · Подменыш
          </div>
          <p className="font-body text-[15px] leading-relaxed text-[#d9e2ec]">{stepMessage}</p>
          {state.act4Step === 'pick_log' && (
            <p className="font-body text-sm text-[#a6b6c6]">{ACT4_BEATS[1]}</p>
          )}
        </div>

        {/* Interactive drop target: Mouth of the stove */}
        <div
          onDragOver={(e) => {
            if (state.act4Step === 'pick_log') {
              e.preventDefault();
              setDragHover(true);
            }
          }}
          onDragLeave={() => setDragHover(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragHover(false);
            if (state.act4Step === 'pick_log') {
              onPerformStep('pick_log');
            }
          }}
          className={`flex flex-col gap-3 border p-4 transition-colors ${
            dragHover
              ? 'drop-zone-active border-[#d4943e]'
              : 'border-[#adc0d4]/25 bg-[#0e1318]/80'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-[#9fb2c5]">
            <span>Русская печь</span>
            <span className="tabular-nums">
              {state.act4Step === 'pick_log'
                ? '1 / 3'
                : state.act4Step === 'lock_stove'
                  ? '2 / 3'
                  : '3 / 3'}
            </span>
          </div>

          {state.act4Step === 'pick_log' && (
            <button
              type="button"
              onClick={() => onPerformStep('pick_log')}
              className="w-full cursor-pointer border border-[#a83e38] bg-[#8f2d28]/85 px-4 py-3 text-sm font-semibold text-[#f5ecea] transition-colors hover:bg-[#a63630]"
            >
              1. Бросить полено в печь
            </button>
          )}

          {state.act4Step === 'lock_stove' && (
            <button
              type="button"
              onClick={() => onPerformStep('lock_stove')}
              className="w-full cursor-pointer border border-[#c46a64] bg-[#8f2d28] px-4 py-3 text-sm font-semibold text-[#f5ecea] transition-colors hover:bg-[#a63630]"
            >
              2. Захлопнуть заслонку и припереть чугунком
            </button>
          )}

          {state.act4Step === 'find_mitya' && (
            <button
              type="button"
              onClick={() => onPerformStep('find_mitya')}
              className="w-full cursor-pointer border border-[#adc0d4]/60 bg-[#2c3845] px-4 py-3 text-sm font-semibold text-[#edf2f7] transition-colors hover:bg-[#38485a]"
            >
              3. Достать Митю из тряпья за печью
            </button>
          )}

          {state.act4Step === 'done' && (
            <button
              type="button"
              onClick={onAdvanceAct}
              className="w-full cursor-pointer border border-[#d4943e] bg-[#d4943e] px-5 py-3 text-sm font-semibold text-[#120e0a] transition-colors hover:bg-[#e5a852]"
            >
              Заснуть до рассвета →
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
