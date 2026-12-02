'use client';

import { ShieldCheck } from 'lucide-react';
import Reveal, { RevealGroup, revealItem } from '@/components/motion/Reveal';
import { motion } from 'motion/react';

const GUARDRAILS = [
  {
    title: 'Read-only by architecture',
    copy: 'No wallet connection, no signatures, no custody. The explorer takes a public address and never asks for a key.',
  },
  {
    title: 'Nothing without a source',
    copy: 'Every number in an answer points back to the fetch that produced it, with the window it covers.',
  },
  {
    title: 'Honest about limits',
    copy: 'When a fetch fails or a question needs history we do not hold, the answer says so rather than filling the gap.',
  },
];

export default function Guardrails() {
  return (
    <section className="surface-paper relative z-10 pb-16 pt-4 sm:pb-20" aria-labelledby="guardrails-title">
      <div className="shell">
        <div className="rounded-[18px] border border-[#e3e5da] bg-[#f2f4ea]/60 px-6 py-9 sm:px-9 sm:py-11">
          <div className="flex flex-wrap items-center justify-between gap-5 border-b border-[#e3e5da] pb-7">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d6d9cc] bg-[#fdfdf8]">
                <ShieldCheck className="h-4 w-4 text-[#334861]" strokeWidth={1.6} />
              </span>
              <div>
                <h2 id="guardrails-title" className="display-md text-[#253241]">
                  Guardrails, not disclaimers
                </h2>
                <p className="mt-0.5 text-[12px] text-[#5f6a78]">
                  The product is shaped so the risky thing cannot happen.
                </p>
              </div>
            </div>
            <span className="pill !border-[#d6d9cc] !bg-[#fdfdf8]">
              <span className="pill-dot" />
              informational only
            </span>
          </div>

          <RevealGroup className="mt-7 grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-10" stagger={0.08}>
            {GUARDRAILS.map((g, i) => (
              <motion.div key={g.title} variants={revealItem}>
                <p className="font-mono text-[10px] tracking-[0.12em] text-[#657082]">
                  {String(i + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-2 text-[14px] font-semibold tracking-[-0.01em] text-[#253241]">
                  {g.title}
                </h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#5f6a78]">{g.copy}</p>
              </motion.div>
            ))}
          </RevealGroup>

          <Reveal delay={0.15} y={10} blur={0}>
            <p className="mt-8 border-t border-[#e3e5da] pt-5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#657082]">
              Not price predictions · not financial advice · use your own judgement
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
