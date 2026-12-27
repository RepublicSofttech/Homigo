import { ArrowRight, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { useScrollStep } from "./useScrollStep";

const GAP = 48; // degrees between two steps on the wheel (7 steps still fit on one circle)
const R = 38; // wheel radius in % of its box
const arc = (r, deg) => (2 * Math.PI * r * deg) / 360;

/** Background per step: plum at the start, berry at the end, so you feel the progress. All stay dark enough for white text. */
const mix = (p) => `rgb(${[[42, 92], [35, 31], [72, 69]].map(([a, b]) => Math.round(a + (b - a) * p)).join(",")})`;

/**
 * Scroll-driven process stage, used for the customer, partner and professional steps.
 * The panel stays in place while you scroll; the wheel turns so the active step sits at 3 o'clock and the text changes.
 *   steps: [[Icon, title, text, points?], ...]   visuals: optional picture per step (large screens)
 * Only transform and opacity move, so it stays light on phones.
 */
export default function ProcessStage({ steps, heading, center, cta, more, visuals, label }) {
  const n = steps.length;
  const [ref, active, jump, skip] = useScrollStep(n);
  const [Icon, title, text, points = []] = steps[active];
  const rot = -active * GAP;

  return (
    <section ref={ref} className="relative text-white transition-colors duration-500" style={{ height: `${n * 60 + 50}vh`, backgroundColor: mix(active / (n - 1)) }} aria-label={label || heading}>
      <div className="sticky top-[58px] flex h-[calc(100vh-58px)] h-[calc(100svh-58px)] flex-col overflow-hidden pb-16 md:pb-0">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 pt-4 lg:pt-8">
          <h2 className="text-xl font-bold leading-tight sm:text-3xl">{heading}</h2>
          <button type="button" onClick={skip} className="shrink-0 rounded-full border border-white/25 px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-white/10">Skip steps</button>
        </div>

        {n <= 4 && (
          <ol className="mx-auto hidden w-full max-w-6xl grid-cols-4 gap-3 px-4 pt-5 lg:grid">
            {steps.map(([, t], i) => (
              <li key={t}>
                <button type="button" onClick={() => jump(i)} className={`w-full border-t-2 pt-2 text-left text-sm font-semibold transition-colors ${i <= active ? "border-accent-500" : "border-white/25"} ${i === active ? "text-accent-500" : "text-white"}`}>{i + 1}. {t}</button>
              </li>
            ))}
          </ol>
        )}

        <div className={`mx-auto grid min-h-0 w-full max-w-6xl flex-1 content-center items-center gap-4 px-4 lg:gap-10 ${visuals ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,.95fr)_minmax(0,.9fr)]" : "lg:grid-cols-2"}`}>
          {/* Wheel */}
          <div className="relative mx-auto aspect-square w-[min(66vw,32vh)] [@media(max-height:700px)]:w-[min(50vw,25vh)] lg:!w-full lg:max-w-[min(480px,68vh)]">
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(255,255,255,.16)" strokeWidth=".8" />
              <circle cx="50" cy="50" r={R} fill="none" stroke="#f5b423" strokeWidth="1.4" strokeLinecap="round"
                strokeDasharray={`${arc(R, 30)} ${arc(R, 360)}`} strokeDashoffset={-arc(R, 75)} />
            </svg>
            <div className="absolute inset-0 transition-transform duration-500 will-change-transform" style={{ transform: `rotate(${rot}deg)` }}>
              {steps.map(([, t], i) => {
                const a = (i * GAP * Math.PI) / 180;
                return (
                  <button key={t} type="button" onClick={() => jump(i)} aria-label={`Step ${i + 1}: ${t}`} aria-current={i === active ? "step" : undefined}
                    className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: `${50 + R * Math.cos(a)}%`, top: `${50 + R * Math.sin(a)}%` }}>
                    <span className="block transition-transform duration-500" style={{ transform: `rotate(${-rot}deg) scale(${i === active ? 1.3 : 1})` }}>
                      <span className={`flex h-10 w-10 items-center justify-center rounded-full font-display font-bold transition-colors duration-300 lg:h-12 lg:w-12 ${
                        i === active ? "bg-accent-500 text-slate-900" : i < active ? "bg-brand-600 text-white" : "bg-slate-700 text-white"}`}>
                        {i < active ? <Check className="h-5 w-5" aria-hidden="true" /> : i + 1}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="absolute left-1/2 top-1/2 flex h-[44%] w-[44%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full bg-slate-950 text-center">
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
                <circle cx="50" cy="50" r="48" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="2.5" />
                <circle cx="50" cy="50" r="48" fill="none" stroke="#c5648e" strokeWidth="2.5" strokeLinecap="round" className="transition-[stroke-dasharray] duration-500"
                  strokeDasharray={`${arc(48, (360 * (active + 1)) / n)} ${arc(48, 360)}`} />
              </svg>
              <Icon key={active} className="h-6 w-6 animate-rise text-accent-500 lg:h-9 lg:w-9" aria-hidden="true" />
              <p className="mt-2 hidden whitespace-pre-line font-display text-xl font-bold leading-tight lg:block">{center}</p>
            </div>
          </div>

          {/* Active step. min-height keeps the wheel still while texts of different length change. */}
          <div className="mx-auto min-h-[15.5rem] w-full [@media(max-height:700px)]:min-h-0 max-w-md lg:mx-0 lg:min-h-0">
            <div key={active} className="animate-rise">
              <p className="text-sm font-semibold text-accent-500">Step {active + 1} of {n}</p>
              <h3 className="mt-1 text-3xl font-bold leading-tight lg:text-4xl">{title}</h3>
              <p className="mt-2 text-slate-200 lg:mt-4 lg:text-lg">{text}</p>
              {points.length > 0 && (
                <ul className="mt-3 space-y-1.5 lg:mt-5 lg:space-y-2.5">
                  {points.map((p) => <li key={p} className="flex items-start gap-2 text-sm lg:text-base"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-500 lg:mt-1" aria-hidden="true" />{p}</li>)}
                </ul>
              )}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-4 lg:mt-8">
              {cta && <Link to={cta[1]} className="btn bg-accent-500 px-5 py-2.5 text-slate-900 hover:bg-accent-600">{cta[0]} <ArrowRight className="h-4 w-4" /></Link>}
              {more && <Link to={more[1]} className="text-sm font-semibold text-white underline-offset-4 hover:underline">{more[0]}</Link>}
            </div>
          </div>

          {visuals && (
            <div className="hidden justify-center lg:flex">
              <div key={active} className="w-full animate-rise">
                <div className="flex justify-center">{visuals[active]}</div>
                <p className="mt-3 text-center text-xs text-slate-300">Sample screen</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
