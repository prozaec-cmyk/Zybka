import { ART_ASSETS } from '../game/assets';
import { getEpilogueEndingLabel, type GameSnapshot } from '../game/engine';
import { EPILOGUE_TEXT } from '../game/story';

interface EpilogueModalProps {
  state: GameSnapshot;
  onRestart: () => void;
  onTitle: () => void;
}

export function EpilogueModal({ state, onRestart, onTitle }: EpilogueModalProps) {
  const ending = getEpilogueEndingLabel(state);
  const mins = Math.floor(state.elapsedSeconds / 60);
  const secs = Math.floor(state.elapsedSeconds % 60);
  const formattedTime = `${mins}:${secs.toString().padStart(2, '0')}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f0d0a]/92 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="epilogue-title"
    >
      <div className="ink-panel-dark woodcut-frame w-full max-w-2xl overflow-hidden text-[#e6d7be]">
        <div className="relative h-48 w-full overflow-hidden border-b border-[#e6d7be]/25 sm:h-56">
          <img
            src={state.act5HasListened ? ART_ASSETS.act5Reality : ART_ASSETS.act5Morning}
            alt={state.act5HasListened ? 'Правда в утренней избе' : 'Утренний свет в избе'}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f0d0a] via-[#0f0d0a]/45 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 px-6 pb-4 sm:px-8">
            <div className="text-xs tracking-wide text-[#d4943e]">Финал истории</div>
            <h2
              id="epilogue-title"
              className="font-woodcut mt-1 text-3xl leading-tight text-[#f6f0e2] sm:text-4xl"
            >
              {ending.title}
            </h2>
          </div>
        </div>

        <div className="px-6 py-6 sm:px-8">
          <p className="font-body text-sm leading-relaxed text-[#e6d7be]/92 sm:text-base">
            {ending.summary}
          </p>
          <p className="mt-3 font-body text-sm italic leading-relaxed text-[#b8a487]">
            {EPILOGUE_TEXT}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-4 border-y border-[#e6d7be]/15 py-4 text-center">
            <div>
              <div className="font-heading text-2xl font-bold tabular-nums text-[#d4943e]">
                {Math.round(state.maxExhaustion)}%
              </div>
              <div className="mt-0.5 text-xs text-[#b8a487]">Пик усталости</div>
            </div>
            <div>
              <div className="font-heading text-2xl font-bold tabular-nums text-[#e6d7be]">
                {state.delusionsDispelled}/2
              </div>
              <div className="mt-0.5 text-xs text-[#b8a487]">Снято мороков</div>
            </div>
            <div>
              <div className="font-heading text-2xl font-bold tabular-nums text-[#e6d7be]">
                {formattedTime}
              </div>
              <div className="mt-0.5 text-xs text-[#b8a487]">Время ночи</div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              data-start="true"
              onClick={onRestart}
              className="flex-1 cursor-pointer border border-[#d4943e] bg-[#d4943e] px-5 py-3 text-sm font-semibold text-[#120e0a] transition-colors hover:bg-[#e1a551]"
            >
              Пройти снова
            </button>
            <button
              type="button"
              onClick={onTitle}
              className="flex-1 cursor-pointer border border-[#e6d7be]/30 px-5 py-3 text-sm text-[#e6d7be] transition-colors hover:border-[#e6d7be]/60 hover:bg-white/5"
            >
              На титульный экран
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
