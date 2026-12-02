'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Reveal from '@/components/motion/Reveal';
import SplitText from '@/components/motion/SplitText';
import { AskVisual, RouteVisual, FetchVisual, AnswerVisual } from '@/components/marketing/PipelineVisuals';

const STEPS = [
  {
    n: '01',
    key: 'ask',
    title: 'Ask the way you think',
    copy: 'Type it like you would say it — in English, Hindi or Bengali. One question, up to 500 characters. No syntax, no filters, no dashboard to learn.',
    Visual: AskVisual,
  },
  {
    n: '02',
    key: 'route',
    title: 'It decides how hard to think',
    copy: 'A small router model reads intent and picks the cheap path for a single lookup or the deeper tool loop for comparisons. You never pay for reasoning you did not need.',
    Visual: RouteVisual,
  },
  {
    n: '03',
    key: 'fetch',
    title: 'Live data, verified server-side',
    copy: 'Prices, TVL, large transfers and headlines are fetched in parallel from verified APIs on our servers. Partial failures degrade the answer — they never trigger a paid retry loop.',
    Visual: FetchVisual,
  },
  {
    n: '04',
    key: 'answer',
    title: 'One answer, sources attached',
    copy: 'The synthesis cites the numbers it used and the window it covers. When the data cannot support a claim, it says so instead of inventing one.',
    Visual: AnswerVisual,
  },
];

const DWELL = 5600;

export default function Pipeline() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (paused || reduce) return;
    const t = setTimeout(() => setActive((i) => (i + 1) % STEPS.length), DWELL);
    return () => clearTimeout(t);
  }, [active, paused, reduce]);

  const ActiveVisual = STEPS[active].Visual;

  return (
    <section id="how" className="surface-paper relative z-10 section" aria-labelledby="how-title">
      <div className="shell">
        <Reveal y={16} blur={4}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">How it works</p>
              <h2 id="how-title" className="display-xl mt-4 max-w-xl text-[#253241]">
                <SplitText text="Four moves, then" stagger={0.05} />
                <span className="block font-serif-display font-normal italic text-[#334861]">
                  <SplitText text="an answer you can check." stagger={0.045} />
                </span>
              </h2>
            </div>
            <p className="max-w-xs text-[13px] leading-relaxed text-[#5f6a78]">
              The whole pipeline is transparent: you can see which stage produced which number.
            </p>
          </div>
        </Reveal>

        <div
          className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          {/* Steps */}
          <div className="lg:col-span-5" role="tablist" aria-label="Pipeline stages" aria-orientation="vertical">
            {STEPS.map((s, i) => {
              const isActive = i === active;
              return (
                <button
                  key={s.key}
                  role="tab"
                  id={`step-tab-${s.key}`}
                  aria-selected={isActive}
                  aria-controls={`step-panel-${s.key}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                      e.preventDefault();
                      setActive((active + 1) % STEPS.length);
                    }
                    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                      e.preventDefault();
                      setActive((active - 1 + STEPS.length) % STEPS.length);
                    }
                  }}
                  className={`group relative block w-full border-t py-5 text-left transition-colors ${
                    isActive ? 'border-[#253241]' : 'border-[#e3e5da] hover:border-[#c9ccbf]'
                  } ${i === STEPS.length - 1 ? 'border-b' : ''}`}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`mt-0.5 font-mono text-[10px] tracking-[0.12em] transition-colors ${
                        isActive ? 'text-[#334861]' : 'text-[#657082]'
                      }`}
                    >
                      {s.n}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3
                        className={`display-md transition-colors ${
                          isActive ? 'text-[#253241]' : 'text-[#5f6a78] group-hover:text-[#3d4a5a]'
                        }`}
                      >
                        {s.title}
                      </h3>
                      <AnimatePresence initial={false}>
                        {isActive && (
                          <motion.p
                            initial={reduce ? false : { opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={reduce ? undefined : { opacity: 0, height: 0 }}
                            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden text-[13px] leading-relaxed text-[#5f6a78]"
                          >
                            <span className="block pt-2">{s.copy}</span>
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Dwell progress */}
                  {isActive && !reduce && (
                    <motion.span
                      key={`${active}-${paused}`}
                      aria-hidden
                      className="absolute -top-px left-0 h-px w-full origin-left bg-[#334861]"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: paused ? 0.35 : 1 }}
                      transition={{ duration: paused ? 0.2 : DWELL / 1000, ease: 'linear' }}
                    />
                  )}
                </button>
              );
            })}
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-[#657082]">
              {String(active + 1).padStart(2, '0')} of {String(STEPS.length).padStart(2, '0')}
            </p>
          </div>

          {/* Panel */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-[18px] border border-[#dcded2] bg-[#fdfdf8] shadow-[0_1px_0_rgba(255,255,255,.9)_inset,0_30px_70px_-40px_rgba(37,50,65,.4)]">
              <div className="flex items-center justify-between border-b border-[#e6e8dd] px-5 py-2.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#657082]">
                  chainpulse · {STEPS[active].key}
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[10px] text-[#5f6a78]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2f7a5c]" />
                  stage {active + 1}
                </span>
              </div>
              <div
                role="tabpanel"
                id={`step-panel-${STEPS[active].key}`}
                aria-labelledby={`step-tab-${STEPS[active].key}`}
                className="min-h-[330px] p-5 sm:min-h-[310px] sm:p-7"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={STEPS[active].key}
                    initial={reduce ? false : { opacity: 0, y: 10, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={reduce ? undefined : { opacity: 0, y: -8, filter: 'blur(3px)' }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full"
                  >
                    <ActiveVisual />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
