import React, { useEffect, useRef } from 'react';
import { StarIcon } from './Icons';

interface IntroOverlayProps {
  onDone: () => void;
}

const HERO_IMG_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261220_163946_0118aff2-07c8-4a38-999d-25cb84960565.png&w=1400&q=85';

export const IntroOverlay: React.FC<IntroOverlayProps> = ({ onDone }) => {
  const topRef = useRef<HTMLDivElement>(null);
  const botRef = useRef<HTMLDivElement>(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      document.documentElement.classList.remove('intro');
      document.documentElement.classList.add('done');
      onDone();
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      finish();
      return;
    }

    const failsafe = window.setTimeout(finish, 2600);
    let started = false;

    const runTimeline = () => {
      if (started || finishedRef.current) return;
      started = true;

      const anims: Animation[] = [];
      const topEl = topRef.current;
      const botEl = botRef.current;

      if (topEl) {
        anims.push(
          topEl.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-100%)' }], {
            delay: 425,
            duration: 380,
            easing: 'cubic-bezier(.25,1,.5,1)',
            fill: 'forwards',
          })
        );
      }
      if (botEl) {
        anims.push(
          botEl.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], {
            delay: 425,
            duration: 380,
            easing: 'cubic-bezier(.25,1,.5,1)',
            fill: 'forwards',
          })
        );
      }

      const l1 = document.querySelector<HTMLElement>('.hero-ln-1');
      const sc1 = document.querySelector<HTMLElement>('.hero-sc-1');
      const l2 = document.querySelector<HTMLElement>('.hero-ln-2');
      const sc2 = document.querySelector<HTMLElement>('.hero-sc-2');
      const dot = document.querySelector<HTMLElement>('.hero-dot');

      if (sc1) {
        anims.push(
          sc1.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], {
            delay: 550,
            duration: 300,
            easing: 'cubic-bezier(.22,1,.36,1)',
            fill: 'forwards',
          })
        );
      }
      if (l1) {
        anims.push(
          l1.animate([{ transform: 'translateY(0.085em)' }, { transform: 'translateY(0)' }], {
            delay: 550,
            duration: 550,
            easing: 'ease-out',
            fill: 'forwards',
          })
        );
      }
      if (sc2) {
        anims.push(
          sc2.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], {
            delay: 633,
            duration: 300,
            easing: 'cubic-bezier(.22,1,.36,1)',
            fill: 'forwards',
          })
        );
      }
      if (l2) {
        anims.push(
          l2.animate([{ transform: 'translateY(0.045em)' }, { transform: 'translateY(0)' }], {
            delay: 633,
            duration: 467,
            easing: 'ease-out',
            fill: 'forwards',
          })
        );
      }
      if (dot) {
        anims.push(
          dot.animate(
            [
              { opacity: 0, transform: 'scale(0.4)' },
              { opacity: 1, transform: 'scale(1)' },
            ],
            {
              delay: 783,
              duration: 50,
              easing: 'linear',
              fill: 'forwards',
            }
          )
        );
      }

      if (anims.length === 0) {
        finish();
        return;
      }

      Promise.allSettled(anims.map((a) => a.finished)).then(() => {
        anims.forEach((a) => {
          try {
            a.commitStyles?.();
            a.cancel();
          } catch {
            // ignore
          }
        });
        [l1, sc1, l2, sc2, dot].forEach((el) => {
          if (el) el.style.cssText = '';
        });
        finish();
      });
    };

    const img = new Image();
    img.src = HERO_IMG_URL;
    const imgReady = img.decode ? img.decode().catch(() => {}) : Promise.resolve();
    const fontsReady = document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve();
    const cap = new Promise<void>((resolve) => window.setTimeout(resolve, 1400));

    Promise.race([Promise.all([fontsReady, imgReady]), cap]).then(runTimeline);

    return () => {
      window.clearTimeout(failsafe);
    };
  }, [onDone]);

  return (
    <div className="intro-overlay" aria-hidden="true">
      <div ref={topRef} className="intro-half intro-top">
        <StarIcon className="intro-star" />
      </div>
      <div ref={botRef} className="intro-half intro-bot">
        <StarIcon className="intro-star" />
      </div>
    </div>
  );
};
