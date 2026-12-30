interface PauseModalProps {
  onResume: () => void;
  onOpenChapters: () => void;
  onRestart: () => void;
  onTitle: () => void;
}

export function PauseModal({
  onResume,
  onOpenChapters,
  onRestart,
  onTitle,
}: PauseModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
    >
      <div className="ink-panel-dark woodcut-frame w-full max-w-sm px-7 py-8 text-center text-[#e6d7be]">
        <h2 id="pause-title" className="font-woodcut text-3xl tracking-wide text-[#e6d7be]">
          Пауза
        </h2>
        <p className="mt-2 text-sm text-[#b8a487]">
          Зыбка замерла в полумраке.
        </p>

        <div className="mt-7 flex flex-col gap-3">
          <button
            type="button"
            onClick={onResume}
            className="w-full cursor-pointer border border-[#d4943e] bg-[#d4943e] px-5 py-3 text-sm font-semibold text-[#120e0a] transition-colors hover:bg-[#e1a551]"
          >
            Продолжить вахту
          </button>
          <button
            type="button"
            onClick={onOpenChapters}
            className="w-full cursor-pointer border border-[#e6d7be]/30 px-5 py-2.5 text-sm text-[#e6d7be] transition-colors hover:border-[#d4943e]/70 hover:bg-white/5"
          >
            Выбрать акт
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full cursor-pointer border border-[#e6d7be]/25 px-5 py-2.5 text-sm text-[#e6d7be]/90 transition-colors hover:border-[#e6d7be]/55 hover:bg-white/5"
          >
            Начать с первого акта
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="w-full cursor-pointer px-5 py-2 text-sm text-[#b8a487] transition-colors hover:text-[#e6d7be]"
          >
            На титульный экран
          </button>
        </div>
      </div>
    </div>
  );
}
