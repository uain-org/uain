'use client';

import { useEffect } from 'react';

interface CardState {
  el: HTMLElement;
  isCarousel: boolean;
  maxTilt: number;
  phase: number;
  targetRx: number;
  targetRy: number;
  targetPx: number;
  targetPy: number;
  rx: number;
  ry: number;
  px: number;
  py: number;
  scrollP: number;
  inView: boolean;
  touchActive: boolean;
  hover: boolean;
}

/**
 * Coordinates 3D hover/touch tilt cards, scroll-choreographed mobile 3D depth
 * & specular sweeps, silent calibrated Android gyroscope depth, sticky
 * Collective sculpture choreography, dark spotlights, and calm reveals — with
 * native compositor scrolling (zero wheel hijack) and read/write batched scroll
 * updates (zero layout thrashing).
 */
export function HomeMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.home-page');
    if (!root) return;

    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (
      navigator as Navigator & {
        connection?: EventTarget & { saveData?: boolean };
      }
    ).connection;
    const motionAllowed = !query.matches && !connection?.saveData;

    const revealEls = Array.from(
      root.querySelectorAll<HTMLElement>('[data-reveal]'),
    );

    if (!motionAllowed) {
      for (const el of revealEls) el.setAttribute('data-revealed', 'true');
      return;
    }

    root.setAttribute('data-motion-ready', 'true');

    // 1. One-shot reveals driven solely by IntersectionObserver (zero scroll-time layout reads)
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-revealed', 'true');
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.01, rootMargin: '160px 0px 160px 0px' },
    );
    for (const el of revealEls) revealObserver.observe(el);

    const canHover = window.matchMedia(
      '(hover: hover) and (pointer: fine)',
    ).matches;
    const canAutoGyro =
      !canHover &&
      typeof window.DeviceOrientationEvent !== 'undefined' &&
      typeof (
        window.DeviceOrientationEvent as unknown as {
          requestPermission?: unknown;
        }
      ).requestPermission !== 'function';

    if (!canHover) root.setAttribute('data-touch-depth', 'true');

    // 2. Depth cards (odyssey benefit cards, research, collective sculpture, carousel)
    const depthCards: CardState[] = Array.from(
      root.querySelectorAll<HTMLElement>(
        '[data-depth-card], .home-steps-carousel__card',
      ),
    ).map((el, index) => {
      const isCarousel = el.classList.contains('home-steps-carousel__card');
      const mode = el.dataset.depthCard;
      const maxTilt =
        mode === 'sculpture'
          ? 6.4
          : mode === 'benefit'
            ? 3.8
            : isCarousel || mode === 'subtle'
              ? 3.0
              : 4.8;
      return {
        el,
        isCarousel,
        maxTilt,
        phase: index * 1.15,
        targetRx: 0,
        targetRy: 0,
        targetPx: 0,
        targetPy: 0,
        rx: 0,
        ry: 0,
        px: 0,
        py: 0,
        scrollP: 0,
        inView: false,
        touchActive: false,
        hover: false,
      };
    });

    const parallaxBgs = Array.from(
      root.querySelectorAll<HTMLElement>('[data-parallax-bg]'),
    ).map((el) => ({ el, inView: false }));
    const spotlights = Array.from(
      root.querySelectorAll<HTMLElement>('[data-spotlight]'),
    );
    const masthead = root.querySelector<HTMLElement>('.masthead--merged');
    const rolesTrack = root.querySelector<HTMLElement>('.home-roles-track');
    const rolesSection = rolesTrack?.querySelector<HTMLElement>('.home-roles');
    const roleChapters = Array.from(
      root.querySelectorAll<HTMLElement>('[data-role-chapter]'),
    );
    let rolesInView = false;
    let lastScrolledState: boolean | null = null;

    // Track visibility with IntersectionObserver so off-screen elements never trigger getBoundingClientRect()
    const cardMap = new Map<Element, CardState>();
    const bgMap = new Map<Element, { el: HTMLElement; inView: boolean }>();
    const visObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const card = cardMap.get(entry.target);
          if (card) card.inView = entry.isIntersecting;
          const bg = bgMap.get(entry.target);
          if (bg) bg.inView = entry.isIntersecting;
          if (entry.target === rolesTrack) rolesInView = entry.isIntersecting;
        }
      },
      { rootMargin: '160px 0px 160px 0px' },
    );
    for (const card of depthCards) {
      if (!card.isCarousel) {
        cardMap.set(card.el, card);
        visObserver.observe(card.el);
      }
    }
    for (const bg of parallaxBgs) {
      bgMap.set(bg.el, bg);
      visObserver.observe(bg.el);
    }
    if (rolesTrack) visObserver.observe(rolesTrack);

    let gyroX = 0;
    let gyroY = 0;
    let gyroActive = false;
    let baseGamma: number | null = null;
    let baseBeta: number | null = null;
    let rafId = 0;
    let ambientTimer = 0;
    const motionStart = performance.now();

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const applyMobileCardTargets = (card: CardState, nowSec: number) => {
      if (canHover || card.isCarousel || card.touchActive || !card.inView) {
        return;
      }
      const ambX = gyroActive ? 0 : Math.sin(nowSec * 0.62 + card.phase) * 0.68;
      const ambY = gyroActive
        ? 0
        : Math.cos(nowSec * 0.45 + card.phase * 0.7) * 0.48;
      const driveX = gyroActive ? gyroX : ambX;
      const driveY = gyroActive ? gyroY : ambY;

      const scrollPitch = card.scrollP * (card.maxTilt * 1.15);
      const scrollYaw = card.scrollP * -1.8;
      card.targetRx = scrollPitch + -driveY * (card.maxTilt * 0.72);
      card.targetRy = scrollYaw + driveX * (card.maxTilt * 0.85);
      card.targetPx = Math.max(-1, Math.min(1, driveX));
      card.targetPy = Math.max(-1, Math.min(1, driveY));

      const mx = Math.max(
        8,
        Math.min(92, 50 + card.scrollP * 34 + driveX * 28),
      );
      const my = Math.max(
        8,
        Math.min(92, 50 - card.scrollP * 36 + driveY * 22),
      );
      const sheen = Math.max(
        0.18,
        Math.min(0.9, (1 - Math.abs(card.scrollP) * 0.95) * 0.82),
      );
      card.el.style.setProperty('--mx', `${mx.toFixed(1)}%`);
      card.el.style.setProperty('--my', `${my.toFixed(1)}%`);
      card.el.style.setProperty('--sheen-opacity', sheen.toFixed(3));
    };

    // Strict READ-then-WRITE scroll update: zero forced synchronous layouts!
    const updateScrollMetrics = () => {
      const vh = window.innerHeight || 900;
      const scrollY = window.scrollY;
      const nowSec = (performance.now() - motionStart) / 1000;

      // PASS 1: READS ONLY
      let rolesP: number | null = null;
      if (rolesInView && rolesTrack && rolesSection) {
        const rr = rolesTrack.getBoundingClientRect();
        const rSpan = Math.max(1, rr.height - vh);
        rolesP = Math.max(0, Math.min(1, -rr.top / rSpan));
      }

      const cardReads: { card: CardState; progress: number }[] = [];
      for (const card of depthCards) {
        if (card.isCarousel || !card.inView) continue;
        const r = card.el.getBoundingClientRect();
        const center = r.top + r.height * 0.5;
        const progress = Math.max(
          -1,
          Math.min(1, (vh * 0.5 - center) / (vh * 0.72)),
        );
        cardReads.push({ card, progress });
      }

      const bgReads: { el: HTMLElement; progress: number }[] = [];
      for (const bg of parallaxBgs) {
        if (!bg.inView) continue;
        const r = bg.el.getBoundingClientRect();
        const center = r.top + r.height * 0.5;
        const progress = Math.max(
          -1,
          Math.min(1, (vh * 0.5 - center) / (vh * 0.9)),
        );
        bgReads.push({ el: bg.el, progress });
      }

      // PASS 2: WRITES ONLY
      if (masthead) {
        const scrolled = scrollY > 24;
        if (scrolled !== lastScrolledState) {
          lastScrolledState = scrolled;
          masthead.classList.toggle('masthead--scrolled', scrolled);
        }
      }

      if (rolesP !== null && rolesSection) {
        rolesSection.style.setProperty('--roles-scroll', rolesP.toFixed(4));
        const activeIdx = rolesP < 0.5 ? '0' : '1';
        for (const ch of roleChapters) {
          const want = ch.dataset.roleChapter === activeIdx ? 'true' : 'false';
          if (ch.dataset.active !== want) ch.dataset.active = want;
        }
      }

      for (const { card, progress } of cardReads) {
        card.scrollP = progress;
        card.el.style.setProperty('--scroll-p', progress.toFixed(4));
        if (!canHover) {
          applyMobileCardTargets(card, nowSec);
          schedule();
        }
      }

      for (const { el, progress } of bgReads) {
        el.style.setProperty('--bg-scroll', progress.toFixed(4));
      }
    };

    const tick = () => {
      rafId = 0;
      let active = false;

      for (const card of depthCards) {
        if (card.isCarousel && card.el.dataset.position !== 'active') continue;
        const ease = card.hover || card.touchActive ? 0.16 : 0.11;
        card.rx += (card.targetRx - card.rx) * ease;
        card.ry += (card.targetRy - card.ry) * ease;
        card.px += (card.targetPx - card.px) * ease;
        card.py += (card.targetPy - card.py) * ease;

        const moving =
          Math.abs(card.targetRx - card.rx) > 0.015 ||
          Math.abs(card.targetRy - card.ry) > 0.015 ||
          Math.abs(card.targetPx - card.px) > 0.002 ||
          Math.abs(card.targetPy - card.py) > 0.002;

        card.el.style.setProperty('--rx', `${card.rx.toFixed(2)}deg`);
        card.el.style.setProperty('--ry', `${card.ry.toFixed(2)}deg`);
        card.el.style.setProperty('--dx', card.px.toFixed(4));
        card.el.style.setProperty('--dy', card.py.toFixed(4));

        if (moving) active = true;
      }

      if (active) schedule();
    };

    const cleanups: (() => void)[] = [];

    if (canHover) {
      for (const card of depthCards) {
        const onMove = (event: PointerEvent) => {
          if (card.isCarousel && card.el.dataset.position !== 'active') return;
          const r = card.el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return;
          const nx = Math.max(
            -1,
            Math.min(1, ((event.clientX - r.left) / r.width - 0.5) * 2),
          );
          const ny = Math.max(
            -1,
            Math.min(1, ((event.clientY - r.top) / r.height - 0.5) * 2),
          );
          card.hover = true;
          card.targetRy = nx * card.maxTilt;
          card.targetRx = -ny * card.maxTilt;
          card.targetPx = nx;
          card.targetPy = ny;
          card.el.style.setProperty(
            '--mx',
            `${(((event.clientX - r.left) / r.width) * 100).toFixed(1)}%`,
          );
          card.el.style.setProperty(
            '--my',
            `${(((event.clientY - r.top) / r.height) * 100).toFixed(1)}%`,
          );
          card.el.setAttribute('data-hover', 'true');
          schedule();
        };

        const onLeave = () => {
          card.hover = false;
          card.targetRx = 0;
          card.targetRy = 0;
          card.targetPx = 0;
          card.targetPy = 0;
          card.el.removeAttribute('data-hover');
          schedule();
        };

        card.el.addEventListener('pointermove', onMove, { passive: true });
        card.el.addEventListener('pointerleave', onLeave, { passive: true });
        cleanups.push(() => {
          card.el.removeEventListener('pointermove', onMove);
          card.el.removeEventListener('pointerleave', onLeave);
        });
      }

      for (const spot of spotlights) {
        const onMove = (event: PointerEvent) => {
          const r = spot.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return;
          const x = ((event.clientX - r.left) / r.width) * 100;
          const y = ((event.clientY - r.top) / r.height) * 100;
          spot.style.setProperty('--spot-x', `${x.toFixed(1)}%`);
          spot.style.setProperty('--spot-y', `${y.toFixed(1)}%`);
          spot.setAttribute('data-spot-active', 'true');
        };
        const onLeave = () => {
          spot.removeAttribute('data-spot-active');
        };
        spot.addEventListener('pointermove', onMove, { passive: true });
        spot.addEventListener('pointerleave', onLeave, { passive: true });
        cleanups.push(() => {
          spot.removeEventListener('pointermove', onMove);
          spot.removeEventListener('pointerleave', onLeave);
        });
      }
    } else {
      for (const card of depthCards) {
        if (card.isCarousel) continue;
        const applyTouch = (event: PointerEvent) => {
          if (event.pointerType === 'mouse') return;
          const r = card.el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return;
          const nx = Math.max(
            -1,
            Math.min(1, ((event.clientX - r.left) / r.width - 0.5) * 2),
          );
          const ny = Math.max(
            -1,
            Math.min(1, ((event.clientY - r.top) / r.height - 0.5) * 2),
          );
          card.touchActive = true;
          card.targetRy = nx * Math.min(6.4, card.maxTilt * 1.25);
          card.targetRx = -ny * Math.min(5.6, card.maxTilt * 1.15);
          card.targetPx = nx;
          card.targetPy = ny;
          card.el.style.setProperty(
            '--mx',
            `${(((event.clientX - r.left) / r.width) * 100).toFixed(1)}%`,
          );
          card.el.style.setProperty(
            '--my',
            `${(((event.clientY - r.top) / r.height) * 100).toFixed(1)}%`,
          );
          card.el.style.setProperty('--sheen-opacity', '0.95');
          schedule();
        };
        const releaseTouch = () => {
          if (!card.touchActive) return;
          card.touchActive = false;
          applyMobileCardTargets(card, (performance.now() - motionStart) / 1000);
          schedule();
        };
        card.el.addEventListener('pointerdown', applyTouch, { passive: true });
        card.el.addEventListener('pointermove', applyTouch, { passive: true });
        card.el.addEventListener('pointerup', releaseTouch, { passive: true });
        card.el.addEventListener('pointercancel', releaseTouch, {
          passive: true,
        });
        cleanups.push(() => {
          card.el.removeEventListener('pointerdown', applyTouch);
          card.el.removeEventListener('pointermove', applyTouch);
          card.el.removeEventListener('pointerup', releaseTouch);
          card.el.removeEventListener('pointercancel', releaseTouch);
        });
      }

      if (canAutoGyro) {
        const onOrientation = (event: DeviceOrientationEvent) => {
          if (event.gamma === null || event.beta === null) return;
          gyroActive = true;
          if (baseGamma === null || baseBeta === null) {
            baseGamma = event.gamma;
            baseBeta = event.beta;
            return;
          }
          baseGamma += (event.gamma - baseGamma) * 0.012;
          baseBeta += (event.beta - baseBeta) * 0.012;
          gyroX = Math.max(-1, Math.min(1, (event.gamma - baseGamma) / 24));
          gyroY = Math.max(-1, Math.min(1, (event.beta - baseBeta) / 20));
          const nowSec = (performance.now() - motionStart) / 1000;
          for (const card of depthCards) {
            if (card.inView && !card.touchActive && !card.isCarousel) {
              applyMobileCardTargets(card, nowSec);
            }
          }
          schedule();
        };
        window.addEventListener('deviceorientation', onOrientation, {
          passive: true,
        });
        cleanups.push(() => {
          window.removeEventListener('deviceorientation', onOrientation);
        });
      }

      ambientTimer = window.setInterval(() => {
        if (gyroActive || document.hidden) return;
        const nowSec = (performance.now() - motionStart) / 1000;
        let anyVisible = false;
        for (const card of depthCards) {
          if (card.inView && !card.touchActive && !card.isCarousel) {
            applyMobileCardTargets(card, nowSec);
            anyVisible = true;
          }
        }
        if (anyVisible) schedule();
      }, 90);
    }

    let scrollRaf = 0;
    const onScroll = () => {
      if (!scrollRaf) {
        scrollRaf = window.requestAnimationFrame(() => {
          scrollRaf = 0;
          updateScrollMetrics();
        });
      }
    };

    updateScrollMetrics();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      revealObserver.disconnect();
      visObserver.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
      if (ambientTimer) window.clearInterval(ambientTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      for (const fn of cleanups) fn();
      root.removeAttribute('data-motion-ready');
      root.removeAttribute('data-touch-depth');
      masthead?.classList.remove('masthead--scrolled');
    };
  }, []);

  return null;
}
