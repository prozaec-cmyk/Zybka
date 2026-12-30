import { ART_ASSETS } from '../game/assets';

interface TitleScreenProps {
  pointer: { x: number; y: number };
  onStart: () => void;
  onOpenChapters: () => void;
}

export function TitleScreen({ pointer, onStart, onOpenChapters }: TitleScreenProps) {
  const shiftX = (pointer.x - 0.5) * -10;
  const shiftY = (pointer.y - 0.5) * -6;

  return (
    <main className="relative flex min-h-screen w-full items-center justify-end overflow-hidden bg-[#0f0d0a]">
      {/* Full-bleed illustrated woodcut backdrop with subtle 2.5D parallax */}
      <div
        className="pointer-events-none fixed inset-[-14px] transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${shiftX.toFixed(1)}px, ${shiftY.toFixed(1)}px, 0) scale(1.015)`,
        }}
      >
        <img
          src={ART_ASSETS.act1Cradle}
          alt="Тёмная изба с подвешенной лубяной зыбкой под свет лампады"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-left"
        />
        {/* Gentle dark gradient backing on narrow screens so text remains readable */}
        <div className="absolute inset-0 bg-gradient-to-l from-[#0f0d0a]/95 via-[#0f0d0a]/55 to-transparent lg:from-[#0f0d0a]/75 lg:via-[#0f0d0a]/15 lg:to-transparent" />
      </div>

      {/* Right-third negative-space title lockup */}
      <section className="relative z-20 flex w-full max-w-xl flex-col items-start px-7 py-16 sm:px-12 lg:mr-14 lg:max-w-lg lg:px-6 xl:mr-24">
        <div className="mb-3 flex items-center gap-3 text-xs tracking-[0.22em] text-[#d4943e] uppercase">
          <svg
            viewBox="0 0 36 12"
            className="h-3 w-8 stroke-[#d4943e]"
            fill="none"
            strokeWidth="1.2"
            aria-hidden="true"
          >
            <path d="M1 6h12M23 6h12" />
            <path d="M18 1l5 5-5 5-5-5z" />
          </svg>
          <span>По мотивам рассказа Зачесова</span>
        </div>

        {/* Custom woodcut-style display lockup */}
        <h1 className="font-woodcut text-[clamp(3.6rem,8vw,6.2rem)] leading-[0.92] tracking-[0.04em] text-[#f0e3cc] drop-shadow-[0_6px_24px_rgba(0,0,0,0.9)]">
          ЗЫБКА
        </h1>

        <p className="font-heading mt-3 text-2xl italic tracking-wide text-[#d4943e] sm:text-3xl">
          Скрр-крря
        </p>

        <p className="mt-5 max-w-sm font-body text-sm leading-relaxed text-[#cbb99d] sm:text-[15px]">
          Интерактивный фолк-хоррор о пятой бессонной ночи, навязчивом скрипе жерди и границе между усталостью и мороком.
        </p>

        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="cursor-pointer border border-[#d4943e] bg-[#d4943e] px-8 py-3.5 text-sm font-semibold tracking-wide text-[#120e0a] transition-colors duration-150 hover:bg-[#e5a852] whitespace-nowrap"
          >
            Начать вахту
          </button>

          <button
            type="button"
            onClick={onOpenChapters}
            className="cursor-pointer border border-[#e6d7be]/35 bg-[#0f0d0a]/70 px-6 py-3.5 text-sm text-[#e6d7be] transition-colors duration-150 hover:border-[#d4943e]/80 hover:bg-[#1d1711] whitespace-nowrap"
          >
            Главы ночи
          </button>
        </div>
      </section>

      {/* Clean borderless control hint in bottom safe margin */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#0f0d0a]/95 via-[#0f0d0a]/65 to-transparent px-6 pt-10 pb-5 text-center text-xs tracking-wide text-[#cbb99d]/90">
        Enter — начать · A / D или клики — качать зыбку · Пробел — моргать · Esc — пауза
      </div>
    </main>
  );
}
