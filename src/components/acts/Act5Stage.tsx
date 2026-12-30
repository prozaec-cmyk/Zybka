import { Ear } from 'lucide-react';
import { ART_ASSETS } from '../../game/assets';
import type { GameSnapshot } from '../../game/engine';
import { ACT5_BEATS, ACT5_REALITY_TEXT, ACT5_STOVE_LIT_TEXT } from '../../game/story';

interface Act5StageProps {
  state: GameSnapshot;
  onLightStove: () => void;
  onListen: () => void;
  onFinish: () => void;
}

export function Act5Stage({ state, onLightStove, onListen, onFinish }: Act5StageProps) {
  const reality = state.act5RealityActive;

  return (
    <div
      className={`relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center gap-5 px-4 pt-24 pb-10 sm:px-6 lg:flex-row lg:items-center lg:gap-7 ${
        reality ? 'text-[#f2e9e4]' : 'text-[#1e1913]'
      }`}
    >
      {/* Sun-drenched lubok woodcut OR chilling reality flash */}
      <div className="relative w-full lg:w-[62%]">
        <div
          className={`relative aspect-[16/9] w-full overflow-hidden transition-all duration-150 ${
            reality
              ? 'woodcut-frame-cold animate-reality-flicker bg-[#0f0c0b]'
              : 'woodcut-frame-morning bg-[#f6f0e2]'
          }`}
        >
          <img
            src={reality ? ART_ASSETS.act5Reality : ART_ASSETS.act5Morning}
            alt={
              reality
                ? 'Правда: в зыбке лежит мёртвое полено, из запертой печи сочится дым'
                : 'Ослепительное утро, зыбка под тулупом и печь, запертая чугунком'
            }
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />

          {reality && (
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2a0a08]/70 via-transparent to-[#0f0d0a]/40" />
          )}

          <div
            className={`absolute inset-x-0 bottom-0 px-4 py-2 text-xs ${
              reality
                ? 'border-t border-[#c46a64]/40 bg-[#140b0a]/92 font-semibold text-[#f5d5ce]'
                : 'border-t border-[#1e1913]/20 bg-[#f6f0e2]/94 font-medium text-[#2c2318]'
            }`}
          >
            {reality
              ? 'Мгновение прозрения — слышен тонкий детский стон из печи…'
              : state.act5StoveLit
                ? 'Печь растоплена. В трубе «завывает ветер».'
                : 'Морозный ноябрьский полдень'}
          </div>
        </div>
      </div>

      {/* Morning dialogue & haunting «Прислушаться» reveal */}
      <aside
        className={`flex w-full flex-col justify-between gap-5 px-5 py-6 sm:px-7 lg:w-[38%] ${
          reality ? 'ink-panel-dark text-[#f0e3cc]' : 'ink-panel-morning text-[#1e1913]'
        }`}
      >
        <div className="space-y-3">
          <div
            className={`font-heading text-xs tracking-[0.18em] uppercase ${
              reality ? 'text-[#c46a64]' : 'text-[#9a6b1f]'
            }`}
          >
            {reality ? 'Правда' : 'Акт V · Светлое утро'}
          </div>

          <p className="font-body text-[15px] leading-relaxed">
            {reality
              ? ACT5_REALITY_TEXT
              : state.act5StoveLit
                ? ACT5_STOVE_LIT_TEXT
                : ACT5_BEATS[0]}
          </p>

          {!reality && !state.act5StoveLit && (
            <>
              <p className="font-body text-sm leading-relaxed opacity-85">{ACT5_BEATS[1]}</p>
              <p className="font-body text-sm italic leading-relaxed opacity-80">{ACT5_BEATS[2]}</p>
            </>
          )}
        </div>

        <div
          className={`flex flex-col gap-3 border-t pt-4 ${
            reality ? 'border-[#e6d7be]/20' : 'border-[#1e1913]/20'
          }`}
        >
          {!state.act5StoveLit ? (
            <button
              type="button"
              onClick={onLightStove}
              className="w-full cursor-pointer border border-[#1e1913] bg-[#c99738] px-5 py-3 text-sm font-semibold text-[#1b150e] transition-colors hover:bg-[#d8a646]"
            >
              Поправить тулуп и затопить печь
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onListen}
                className={`flex w-full cursor-pointer items-center justify-center gap-2 border px-5 py-3 text-sm font-semibold transition-colors ${
                  reality
                    ? 'border-[#c46a64] bg-[#8f2d28] text-[#f6f0e2]'
                    : 'border-[#1e1913] bg-[#1e1913] text-[#f6f0e2] hover:bg-[#332a20]'
                }`}
              >
                <Ear className="h-4 w-4" aria-hidden="true" />
                {state.act5HasListened ? 'Прислушаться снова' : 'Прислушаться к печи'}
              </button>

              <button
                type="button"
                onClick={onFinish}
                className={`w-full cursor-pointer border px-5 py-2.5 text-sm transition-colors ${
                  reality
                    ? 'border-[#e6d7be]/40 text-[#e6d7be] hover:bg-white/10'
                    : 'border-[#1e1913]/35 text-[#1e1913] hover:bg-[#1e1913]/8'
                }`}
              >
                Завершить историю →
              </button>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
