import { ACT_META, type ActId } from '../game/story';

interface ActSelectModalProps {
  currentAct: ActId;
  onSelectAct: (act: ActId) => void;
  onClose: () => void;
}

const ACTS: ActId[] = [1, 2, 3, 4, 5];

export function ActSelectModal({ currentAct, onSelectAct, onClose }: ActSelectModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chapters-title"
    >
      <div className="ink-panel-dark woodcut-frame w-full max-w-lg px-6 py-7 text-[#e6d7be] sm:px-8">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#e6d7be]/20 pb-3">
          <h2 id="chapters-title" className="font-woodcut text-2xl tracking-wide sm:text-3xl">
            Главы ночи
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer px-2 py-1 text-sm text-[#b8a487] transition-colors hover:text-[#e6d7be]"
          >
            Закрыть
          </button>
        </div>

        <div className="mt-5 flex flex-col divide-y divide-[#e6d7be]/12">
          {ACTS.map((actId) => {
            const meta = ACT_META[actId];
            const isActive = actId === currentAct;
            return (
              <button
                key={actId}
                type="button"
                onClick={() => onSelectAct(actId)}
                className={`group flex w-full cursor-pointer items-center justify-between gap-4 px-3 py-3.5 text-left transition-colors hover:bg-white/6 ${
                  isActive ? 'bg-[#d4943e]/12' : ''
                }`}
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-woodcut text-xl text-[#d4943e]">
                    {meta.roman}
                  </span>
                  <div>
                    <div className="font-heading text-lg font-semibold leading-tight text-[#e6d7be]">
                      {meta.title}
                    </div>
                    <div className="mt-0.5 text-xs text-[#b8a487]">{meta.paletteLabel}</div>
                  </div>
                </div>
                <span className="shrink-0 text-xs text-[#d4943e] opacity-80 transition-opacity group-hover:opacity-100">
                  Перейти
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
