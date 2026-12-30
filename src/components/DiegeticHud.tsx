import { Eye, Flame, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { ACT_META } from '../game/story';
import type { GameSnapshot } from '../game/engine';

interface DiegeticHudProps {
  state: GameSnapshot;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
}

export function DiegeticHud({
  state,
  muted,
  onToggleMute,
  onPause,
  onRestart,
}: DiegeticHudProps) {
  const meta = ACT_META[state.act];
  const isMorning = state.act === 5 && !state.act5RealityActive;
  const exInt = Math.round(state.exhaustion);
  const delInt = Math.round(state.delusion);

  const surfaceCls = isMorning
    ? 'ink-panel-morning text-[#1e1913]'
    : state.act === 3
      ? 'ink-panel-moss text-[#d6dfd2]'
      : state.act === 4
        ? 'ink-panel-cold text-[#d2dde8]'
        : 'ink-panel-dark text-[#e6d7be]';

  const barTrackCls = isMorning ? 'bg-[#1e1913]/15' : 'bg-white/12';
  const exBarCls = isMorning ? 'bg-[#7d5a20]' : exInt > 70 ? 'bg-[#a33b32]' : 'bg-[#d4943e]';
  const delBarCls =
    state.act === 3
      ? 'bg-[#6f8e70]'
      : state.act === 4
        ? 'bg-[#9b3a34]'
        : isMorning
          ? 'bg-[#c99738]'
          : 'bg-[#a67652]';

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-start justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
      {/* Top-Left: Act title & subtle diegetic exhaustion/delusion gauges */}
      <div className={`pointer-events-auto flex flex-col gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3 ${surfaceCls}`}>
        <div className="flex items-baseline gap-2.5">
          <span className="font-woodcut text-base leading-none tracking-wide sm:text-lg">
            Акт {meta.roman}
          </span>
          <span className="text-xs opacity-75 sm:text-sm">{meta.title}</span>
        </div>

        <div className="flex items-center gap-4 text-[11px] sm:text-xs">
          <div className="flex items-center gap-2" title="Истощение">
            <Eye className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
            <span className="whitespace-nowrap opacity-75">Усталость</span>
            <div className={`h-1.5 w-14 overflow-hidden sm:w-20 ${barTrackCls}`}>
              <div
                className={`h-full transition-all duration-150 ${exBarCls}`}
                style={{ width: `${exInt}%` }}
              />
            </div>
            <span className="tabular-nums opacity-90">{exInt}</span>
          </div>

          <div className="hidden items-center gap-2 sm:flex" title="Морок">
            <Flame className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
            <span className="whitespace-nowrap opacity-75">Морок</span>
            <div className={`h-1.5 w-20 overflow-hidden ${barTrackCls}`}>
              <div
                className={`h-full transition-all duration-150 ${delBarCls}`}
                style={{ width: `${delInt}%` }}
              />
            </div>
            <span className="tabular-nums opacity-90">{delInt}</span>
          </div>
        </div>
      </div>

      {/* Top-Right: Compact world-matched utility buttons */}
      <div className="pointer-events-auto flex items-center gap-2">
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleMute();
          }}
          aria-label={muted ? 'Включить звук' : 'Выключить звук'}
          title={muted ? 'Включить звук (M)' : 'Выключить звук (M)'}
          className={`flex h-10 w-10 items-center justify-center transition-colors hover:opacity-100 ${surfaceCls} opacity-90`}
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>

        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.currentTarget.blur();
            onPause();
          }}
          aria-label="Пауза"
          title="Пауза (Esc / P)"
          className={`flex h-10 w-10 items-center justify-center transition-colors hover:opacity-100 ${surfaceCls} opacity-90`}
        >
          <Pause className="h-4 w-4" />
        </button>

        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.currentTarget.blur();
            onRestart();
          }}
          aria-label="Начать заново"
          title="Начать заново (R)"
          className={`hidden h-10 w-10 items-center justify-center transition-colors hover:opacity-100 sm:flex ${surfaceCls} opacity-90`}
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
