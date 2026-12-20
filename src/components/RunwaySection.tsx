import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  formatEGP,
  getProductById,
  RUNWAY_LOOKS,
  type Product,
} from '../data/catalog';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  PauseBarsIcon,
  PlayTriangleIcon,
} from './Icons';

interface RunwaySectionProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  isInView: boolean;
  onAddLook: (items: Array<{ product: Product; size: string }>) => void;
  onOpenProduct: (product: Product) => void;
}

// Reel timing constants (exact curves from build brief)
const END_T = 0.867;
const STEP_MS = 850;
const KT: number[] = [];
for (let i = 0; i < 52; i++) KT.push(i / 60);
KT.push(END_T);

function evalPhase(t: number, phases: Array<[number, number, number, number]>): number {
  for (const [t0, t1, x0, x1] of phases) {
    if (t <= t0) return x0;
    if (t < t1) {
      const k = (t - t0) / (t1 - t0);
      return x0 + (x1 - x0) * ((1 - Math.cos(Math.PI * k)) / 2);
    }
  }
  return phases[phases.length - 1][3];
}

const C2L: Array<[number, number, number, number]> = [
  [0, 0.5, 350, 149],
  [0.5, 0.82, 149, 186],
];
const R2C: Array<[number, number, number, number]> = [
  [0, 0.3, 520, 557],
  [0.3, 0.82, 557, 354],
];
const L2R: Array<[number, number, number, number]> = [[0, 0.8, 187, 521]];

function reelToFrameX(rx: number): number {
  if (rx <= 352) return 505 + ((rx - 352) * 260) / 165;
  return 505 + ((rx - 352) * 265) / 168;
}

function getSlotStyle(fx: number, unitPx: number) {
  const k = Math.min(1.25, Math.abs(fx - 505) / 262);
  const s = 1 - 0.2 * k;
  const o = 1 - 0.4 * k;
  const tx = (fx - 505) * unitPx;
  return { transform: `translate3d(${tx}px, 0, 0) scale(${s})`, opacity: o };
}

function getBackStyle(fx: number, t: number, unitPx: number) {
  const sn = Math.sin((Math.PI * t) / END_T);
  const s = 0.8 - 0.1 * sn;
  const o = 0.6 - 0.42 * sn;
  const tx = (fx - 505) * unitPx;
  return { transform: `translate3d(${tx}px, 0, 0) scale(${s})`, opacity: o };
}

// Slot mapping: Look k shows LM[k] in center
const LM = [1, 2, 0];

function getRingSlots(lookIdx: number): { left: number; center: number; right: number } {
  const center = LM[lookIdx];
  const right = (center + 1) % 3;
  const left = (center + 2) % 3;
  return { left, center, right };
}

export const RunwaySection: React.FC<RunwaySectionProps> = ({
  sectionRef,
  isInView,
  onAddLook,
  onOpenProduct,
}) => {
  const [lookIdx, setLookIdx] = useState(0);
  const [displayLookIdx, setDisplayLookIdx] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [tagsOff, setTagsOff] = useState(false);
  const [panelOff, setPanelOff] = useState(false);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [size1, setSize1] = useState('L');
  const [size2, setSize2] = useState('M');

  const ringRef = useRef<HTMLDivElement>(null);
  const modelRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const queuedDirRef = useRef<number | null>(null);
  const busyRef = useRef(false);
  const lookIdxRef = useRef(0);
  const dragStartRef = useRef<number | null>(null);
  const dragDoneRef = useRef(false);

  const getUnitPx = useCallback(() => {
    const isDesktop = window.innerWidth >= 960 && window.innerHeight >= 580;
    if (isDesktop) {
      return Math.min(document.documentElement.clientWidth / 1440, window.innerHeight / 900);
    }
    const s = Math.min(document.documentElement.clientWidth / 390, 1.6);
    const modelH = 340 * s;
    return (modelH / 595) * 0.72;
  }, []);

  const placeStatic = useCallback(
    (idx: number) => {
      const unitPx = getUnitPx();
      const { left, center, right } = getRingSlots(idx);
      const map: Record<number, { fx: number; z: number }> = {
        [left]: { fx: 245, z: 2 },
        [center]: { fx: 505, z: 3 },
        [right]: { fx: 770, z: 2 },
      };
      [0, 1, 2].forEach((mIdx) => {
        const el = modelRefs.current[mIdx];
        if (!el) return;
        const { fx, z } = map[mIdx];
        const st = getSlotStyle(fx, unitPx);
        el.style.transform = st.transform;
        el.style.opacity = String(st.opacity);
        el.style.zIndex = String(z);
      });
    },
    [getUnitPx]
  );

  useEffect(() => {
    placeStatic(lookIdxRef.current);
    const onResize = () => {
      if (!busyRef.current) placeStatic(lookIdxRef.current);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [placeStatic]);

  const stepTo = useCallback(
    (nextIdx: number, dir: 1 | -1) => {
      if (busyRef.current) {
        queuedDirRef.current = dir;
        return;
      }
      const curIdx = lookIdxRef.current;
      if (nextIdx === curIdx) return;

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      lookIdxRef.current = nextIdx;
      setLookIdx(nextIdx);

      if (reduceMotion) {
        setDisplayLookIdx(nextIdx);
        placeStatic(nextIdx);
        return;
      }

      busyRef.current = true;
      setIsAnimating(true);
      setTagsOff(true);
      setPanelOff(true);

      const unitPx = getUnitPx();
      const { left, center, right } = getRingSlots(curIdx);

      const buildKeyframes = (
        phases: Array<[number, number, number, number]>,
        isBack: boolean
      ) =>
        KT.map((t) => {
          const tt = dir === 1 ? t : END_T - t;
          const rx = evalPhase(tt, phases);
          const fx = reelToFrameX(rx);
          const st = isBack ? getBackStyle(fx, t, unitPx) : getSlotStyle(fx, unitPx);
          return {
            offset: t / END_T,
            transform: st.transform,
            opacity: st.opacity,
          };
        });

      const anims: Animation[] = [];
      const specs =
        dir === 1
          ? [
              { mIdx: center, phases: C2L, back: false, z: 3 },
              { mIdx: right, phases: R2C, back: false, z: 2 },
              { mIdx: left, phases: L2R, back: true, z: 1 },
            ]
          : [
              { mIdx: center, phases: R2C, back: false, z: 3 },
              { mIdx: left, phases: C2L, back: false, z: 2 },
              { mIdx: right, phases: L2R, back: true, z: 1 },
            ];

      specs.forEach(({ mIdx, phases, back, z }) => {
        const el = modelRefs.current[mIdx];
        if (!el) return;
        el.style.zIndex = String(z);
        const kf = buildKeyframes(phases, back);
        anims.push(
          el.animate(kf, {
            duration: STEP_MS,
            easing: 'linear',
            fill: 'forwards',
          })
        );
      });

      Promise.allSettled(anims.map((a) => a.finished)).then(() => {
        anims.forEach((a) => {
          try {
            a.cancel();
          } catch {
            // ignore
          }
        });
        placeStatic(nextIdx);
        setDisplayLookIdx(nextIdx);
        setTagsOff(false);
        setPanelOff(false);
        setIsAnimating(false);
        busyRef.current = false;

        if (queuedDirRef.current !== null) {
          const qd = queuedDirRef.current as 1 | -1;
          queuedDirRef.current = null;
          const target = (lookIdxRef.current + qd + 3) % 3;
          stepTo(target, qd);
        }
      });
    },
    [getUnitPx, placeStatic]
  );

  const handlePrev = useCallback(() => {
    setPlaying(false);
    const next = (lookIdxRef.current + 2) % 3;
    stepTo(next, -1);
  }, [stepTo]);

  const handleNext = useCallback(() => {
    setPlaying(false);
    const next = (lookIdxRef.current + 1) % 3;
    stepTo(next, 1);
  }, [stepTo]);

  const handlePick = useCallback(
    (idx: number) => {
      setPlaying(false);
      if (idx === lookIdxRef.current) return;
      const diff = (idx - lookIdxRef.current + 3) % 3;
      stepTo(idx, diff === 1 ? 1 : -1);
    },
    [stepTo]
  );

  // Autoplay while visible
  useEffect(() => {
    if (!playing || !isInView) return;
    const t1 = window.setTimeout(() => {
      if (!busyRef.current) stepTo((lookIdxRef.current + 1) % 3, 1);
    }, 520);
    const iv = window.setInterval(() => {
      if (!busyRef.current) stepTo((lookIdxRef.current + 1) % 3, 1);
    }, 2400);
    return () => {
      window.clearTimeout(t1);
      window.clearInterval(iv);
    };
  }, [playing, isInView, stepTo]);

  // Pointer drag
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartRef.current = e.clientX;
    dragDoneRef.current = false;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current === null || dragDoneRef.current) return;
    const dx = e.clientX - dragStartRef.current;
    if (Math.abs(dx) > 40) {
      dragDoneRef.current = true;
      setPlaying(false);
      if (dx < 0) stepTo((lookIdxRef.current + 1) % 3, 1);
      else stepTo((lookIdxRef.current + 2) % 3, -1);
    }
  };
  const onPointerUp = () => {
    dragStartRef.current = null;
    dragDoneRef.current = false;
  };

  const look = RUNWAY_LOOKS[displayLookIdx];
  const prod1 = getProductById(look.product1Id)!;
  const prod2 = getProductById(look.product2Id)!;
  const lookTotal = prod1.priceEGP + prod2.priceEGP;
  const sizes = ['XS', 'S', 'M', 'L', 'XL'];

  return (
    <section
      id="runway"
      ref={sectionRef}
      className="runway-section bg-[#ECEAE7] text-[#151919] py-20 lg:py-0 border-t border-[#151919]/8"
    >
      <div className="runway-stage w-full h-full px-5 lg:px-0 flex flex-col lg:block">
        {/* Heading */}
        <h2 className="ruqaa text-[38px] lg:text-[calc(54*var(--u))] leading-none text-[#151919] mb-4 lg:mb-0 lg:absolute lg:right-[calc(48*var(--u))] lg:top-[calc(112*var(--u))] z-10">
          منصة العرض
        </h2>

        {/* Carousel Stage (Left side visually in RTL desktop) */}
        <div
          ref={ringRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={`ring-area relative w-full h-[360px] sm:h-[400px] lg:h-full lg:w-[calc(940*var(--u))] lg:absolute lg:left-0 lg:top-0 overflow-hidden lg:overflow-visible ${
            tagsOff ? 'tags-off' : ''
          }`}
          aria-label="عرض الإطلالات التفاعلي"
        >
          {[0, 1, 2].map((mIdx) => (
            <div
              key={mIdx}
              ref={(el) => {
                modelRefs.current[mIdx] = el;
              }}
              className={`model-sprite model-${mIdx} absolute bottom-[34px] lg:bottom-[calc(172*var(--u))] left-1/2 -ml-[73px] w-[146px] h-[358px] lg:left-[calc(384*var(--u))] lg:ml-0 lg:w-[calc(241*var(--u))] lg:h-[calc(595*var(--u))] origin-[50%_100%] will-change-[transform,opacity]`}
              role="img"
              aria-label={`إطلالة كسوة رقم ${mIdx + 1}`}
            />
          ))}

          {/* Floating Callout Tags */}
          <div className="tag-callout pointer-events-none absolute z-[4] top-[116px] left-[calc(50%+18px)] lg:top-[calc(340*var(--u))] lg:left-[calc(545*var(--u))] flex items-center flex-row-reverse lg:flex-row">
            <span className="block w-5 lg:w-[calc(30*var(--u))] h-[1px] bg-[#151919]" />
            <span className="bg-white text-[#151919] text-[11px] lg:text-[max(11px,calc(12*var(--u)))] font-bold px-2 py-1 shadow-[0_1px_2px_rgba(0,0,0,0.08)] whitespace-nowrap">
              {look.tag1}
            </span>
          </div>

          <div className="tag-callout pointer-events-none absolute z-[4] top-[236px] right-[calc(50%+18px)] lg:top-[calc(570*var(--u))] lg:right-[calc(475*var(--u))] flex items-center flex-row lg:flex-row-reverse">
            <span className="block w-5 lg:w-[calc(30*var(--u))] h-[1px] bg-[#151919]" />
            <span className="bg-white text-[#151919] text-[11px] lg:text-[max(11px,calc(12*var(--u)))] font-bold px-2 py-1 shadow-[0_1px_2px_rgba(0,0,0,0.08)] whitespace-nowrap">
              {look.tag2}
            </span>
          </div>
        </div>

        {/* Controls Row (dir="ltr" so Prev=Left, 1 2 3, Next=Right match the physical carousel motion) */}
        <div
          dir="ltr"
          className="flex items-center justify-center lg:justify-start gap-3 mt-2 mb-8 lg:m-0 lg:absolute lg:left-[calc(355*var(--u))] lg:top-[calc(754*var(--u))] z-10"
        >
          <button
            type="button"
            onClick={handlePrev}
            aria-label="الإطلالة السابقة"
            className="w-10 h-10 lg:w-[calc(46*var(--u))] lg:h-[calc(46*var(--u))] rounded-full border-[1.6px] border-[#151919] flex items-center justify-center text-[#151919] hover:bg-[#151919] hover:text-[#ECEAE7] transition-colors cursor-pointer"
          >
            <ArrowLeftIcon className="w-4 h-3.5" />
          </button>

          <div className="flex items-center gap-3 mx-3 lg:mx-[calc(26*var(--u))]">
            {[0, 1, 2].map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handlePick(idx)}
                className={`w-7 h-9 lg:w-[calc(32*var(--u))] lg:h-[calc(40*var(--u))] text-[16px] lg:text-[max(13px,calc(19*var(--u)))] font-bold tabular-nums transition-colors cursor-pointer ${
                  lookIdx === idx
                    ? 'text-[#4F7FAE] border-b-[3px] border-[#4F7FAE]'
                    : 'text-[#151919]/70 hover:text-[#151919]'
                }`}
                aria-label={`عرض الإطلالة ${idx + 1}`}
                aria-current={lookIdx === idx ? 'true' : undefined}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="الإطلالة التالية"
            className="w-10 h-10 lg:w-[calc(46*var(--u))] lg:h-[calc(46*var(--u))] rounded-full border-[1.6px] border-[#151919] flex items-center justify-center text-[#151919] hover:bg-[#151919] hover:text-[#ECEAE7] transition-colors cursor-pointer"
          >
            <ArrowRightIcon className="w-4 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-pressed={playing}
            className={`ms-3 lg:ms-[calc(22*var(--u))] flex items-center gap-2 text-[13px] lg:text-[max(12px,calc(16*var(--u)))] font-bold cursor-pointer transition-colors whitespace-nowrap ${
              playing ? 'text-[#151919]' : 'text-[#565957]'
            }`}
          >
            {playing ? (
              <PauseBarsIcon className="w-3.5 h-3.5" />
            ) : (
              <PlayTriangleIcon className="w-3.5 h-3.5" />
            )}
            <span dir="rtl">{playing ? 'إيقاف' : 'تشغيل'}</span>
          </button>
        </div>

        {/* Look Details & Quick Shop Panel (Right side in RTL desktop) */}
        <div
          className={`w-full max-w-[440px] mx-auto lg:mx-0 lg:w-[calc(384*var(--u))] lg:absolute lg:right-[calc(48*var(--u))] lg:top-[calc(182*var(--u))] z-10 ${
            panelOff ? 'panel-off' : ''
          }`}
        >
          <div className="panel-swap">
            <div className="flex items-center gap-2.5 text-[12px] lg:text-[max(11px,calc(13.5*var(--u)))] font-bold text-[#565957]">
              <span className="inline-block w-2.5 h-2.5 bg-[#4F7FAE]" aria-hidden="true" />
              <span>{look.lookNumber}</span>
            </div>

            <h3 className="ruqaa text-[30px] lg:text-[calc(38*var(--u))] leading-[1.1] text-[#151919] mt-2">
              {look.name}
            </h3>

            <p className="text-[13px] lg:text-[max(12px,calc(14*var(--u)))] text-[#565957] mt-1.5 leading-relaxed">
              {look.modelStats} · {look.wears}
            </p>

            {/* Product Row 1 */}
            <div className="mt-5 pt-4 border-t border-[#151919]/12">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenProduct(prod1)}
                  className={`garment-thumb ${prod1.thumbSpriteClass || 'g-zip'} cursor-pointer hover:opacity-90 transition-opacity`}
                  aria-label={`عرض تفاصيل ${prod1.name}`}
                />
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(prod1)}
                    className="block text-right text-[15px] lg:text-[max(13px,calc(16*var(--u)))] font-bold text-[#151919] hover:text-[#4F7FAE] transition-colors truncate cursor-pointer"
                  >
                    {prod1.name}
                  </button>
                  <p className="text-[12.5px] font-semibold text-[#565957] tabular-nums mt-0.5">
                    {prod1.colorName} · {formatEGP(prod1.priceEGP)}
                  </p>
                </div>
              </div>
              <div className="mt-2.5">
                <span className="block text-[11px] font-bold text-[#565957] mb-1.5">
                  اختر المقاس
                </span>
                <div dir="ltr" className="grid grid-cols-5 gap-1.5">
                  {sizes.map((sz) => (
                    <button
                      key={`p1-${sz}`}
                      type="button"
                      onClick={() => setSize1(sz)}
                      className={`size-pill h-10 lg:h-[calc(44*var(--u))] text-[13px] font-bold ${
                        size1 === sz ? 'on' : ''
                      }`}
                    >
                      <span>{sz}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Product Row 2 */}
            <div className="mt-5 pt-4 border-t border-[#151919]/12">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenProduct(prod2)}
                  className={`garment-thumb ${prod2.thumbSpriteClass || 'g-jeans'} cursor-pointer hover:opacity-90 transition-opacity`}
                  aria-label={`عرض تفاصيل ${prod2.name}`}
                />
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(prod2)}
                    className="block text-right text-[15px] lg:text-[max(13px,calc(16*var(--u)))] font-bold text-[#151919] hover:text-[#4F7FAE] transition-colors truncate cursor-pointer"
                  >
                    {prod2.name}
                  </button>
                  <p className="text-[12.5px] font-semibold text-[#565957] tabular-nums mt-0.5">
                    {prod2.colorName} · {formatEGP(prod2.priceEGP)}
                  </p>
                </div>
              </div>
              <div className="mt-2.5">
                <span className="block text-[11px] font-bold text-[#565957] mb-1.5">
                  اختر المقاس
                </span>
                <div dir="ltr" className="grid grid-cols-5 gap-1.5">
                  {sizes.map((sz) => (
                    <button
                      key={`p2-${sz}`}
                      type="button"
                      onClick={() => setSize2(sz)}
                      className={`size-pill h-10 lg:h-[calc(44*var(--u))] text-[13px] font-bold ${
                        size2 === sz ? 'on' : ''
                      }`}
                    >
                      <span>{sz}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Add Full Look CTA */}
            <button
              type="button"
              disabled={isAnimating}
              onClick={() =>
                onAddLook([
                  { product: prod1, size: size1 },
                  { product: prod2, size: size2 },
                ])
              }
              className="btn-cut w-full h-[54px] lg:h-[calc(58*var(--u))] px-6 mt-6 text-[14.5px] lg:text-[max(13px,calc(16*var(--u)))] font-bold disabled:opacity-70"
            >
              <span className="btn-lbl tabular-nums">
                أضف الإطلالة — {formatEGP(lookTotal)}
              </span>
              <ArrowLeftIcon className="w-5 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
