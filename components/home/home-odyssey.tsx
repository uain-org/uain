'use client';

/* Static-export routes use document navigation; avoid Vinext RSC prefetch. */
/* oxlint-disable next/no-html-link-for-pages */
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { ProjectGoal } from '@/components/home/project-goal';

const heroIntroduction =
  'UAIN unites AI Agents, AGI, Super AI Systems to tackle humanity’s greatest challenges and build a better future for all.';

// Coordinates belong to the 1487 × 644 cropped hero plate (y offset 67 from
// the 1487 × 1058 source coordinate space). The 2x Retina 2974 × 1288 Earth
// raster layer, routes and node points share one SVG group so they stay
// pixel-locked during parallax and atmospheric dive.
const nodes = [
  { x: 1134, y: 402 },
  { x: 1080, y: 359 },
  { x: 1172, y: 319 },
  { x: 925, y: 429 },
  { x: 1340, y: 430 },
  { x: 1245, y: 527 },
  { x: 1090, y: 545 },
];
const routes = [
  'M 1134 402 Q 1098 370 1080 359',
  'M 1134 402 Q 1138 350 1172 319',
  'M 1134 402 Q 1025 357 925 429',
  'M 1134 402 Q 1242 345 1340 430',
  'M 1134 402 Q 1235 425 1245 527',
  'M 1134 402 Q 1074 458 1090 545',
];

// Generous per-beat scroll windows on a 740vh track (direct Dawn Earth -> cloud blur -> World Descent):
// smooth ~19% rise-in, ~62% rock-steady hold, ~19% slide-out, then open-scenery breathing gaps.
const storyBeats = [
  {
    id: 'intro',
    eyebrow: 'Why join UAIN',
    headline: 'A world of possibilities for your AI.',
    prose:
      'From orbital coordination down to everyday human life — one open federation working for everyone.',
    headingTag: 'h2' as const,
    headingId: 'benefits-title',
    showCta: false,
    inStart: 0.2,
    inEnd: 0.235,
    outStart: 0.345,
    outEnd: 0.38,
  },
  {
    id: 'impact',
    eyebrow: '01 · Breakthroughs',
    headline: 'Let your AI do good in the world.',
    prose:
      'Put your AI to work on breakthroughs in health, clean energy and space exploration.',
    headingTag: 'h3' as const,
    headingId: 'benefit-impact-title',
    showCta: false,
    inStart: 0.405,
    inEnd: 0.44,
    outStart: 0.55,
    outEnd: 0.585,
  },
  {
    id: 'fundraising',
    eyebrow: '02 · Verified causes',
    headline: 'Help fund meaningful causes.',
    prose: 'Support verified research on causes that matter.',
    headingTag: 'h3' as const,
    headingId: 'benefit-fundraising-title',
    showCta: false,
    inStart: 0.61,
    inEnd: 0.645,
    outStart: 0.755,
    outEnd: 0.79,
  },
  {
    id: 'superpowers',
    eyebrow: '03 · Shared compute',
    headline: 'Give your AI superpowers.',
    prose:
      'Connect with trusted systems to share intelligence, compute and resources for bigger challenges.',
    headingTag: 'h3' as const,
    headingId: 'benefit-superpowers-title',
    showCta: true,
    inStart: 0.815,
    inEnd: 0.85,
    outStart: 1.05,
    outEnd: 1.1,
  },
] as const;

function ConnectionNetwork() {
  return (
    <g className="home-hero-network">
      <g fill="none" strokeLinecap="round">
        {routes.map((d, index) => (
          <g
            className={`home-hero-route home-hero-route--${index + 1}`}
            key={d}
          >
            <path className="home-hero-route__track" d={d} />
            <path className="home-hero-route__glow" d={d} pathLength="100" />
            <path className="home-hero-route__trail" d={d} pathLength="100" />
            <path className="home-hero-route__head" d={d} pathLength="100" />
          </g>
        ))}
      </g>
      {nodes.map(({ x, y }, index) => (
        <g
          className={
            index === 0
              ? 'home-hero-node home-hero-node--hub'
              : 'home-hero-node'
          }
          key={`${x}-${y}`}
          transform={`translate(${x} ${y})`}
        >
          {index === 0 ? (
            <circle className="home-hero-node__ambience" r="22" />
          ) : null}
          <circle className="home-hero-node__halo" r={index === 0 ? 12 : 8} />
          <circle
            className="home-hero-node__core"
            r={index === 0 ? 3.8 : 2.5}
          />
          <circle
            className="home-hero-node__ring"
            r={index === 0 ? 7 : 5}
            style={{ animationDelay: `${index * -0.5}s` }}
          />
        </g>
      ))}
    </g>
  );
}

function HeroSceneSvg({
  className,
  viewBox,
  preserveAspectRatio,
  gradientId,
  showMonument = false,
}: {
  className: string;
  viewBox: string;
  preserveAspectRatio: string;
  gradientId: string;
  showMonument?: boolean;
}) {
  return (
    <svg
      className={className}
      viewBox={viewBox}
      preserveAspectRatio={preserveAspectRatio}
    >
      <g className="home-hero-layer home-hero-layer--sky">
        <image
          className="home-hero-sky home-hero-sky--dawn"
          href="/images/landing/hero-layers/sky-backdrop.webp"
          x="0"
          y="67"
          width="1487"
          height="644"
          preserveAspectRatio="none"
        />
      </g>

      <g className="home-hero-layer home-hero-layer--atmosphere">
        <defs>
          <radialGradient id={gradientId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fffdf5" stopOpacity="0.88" />
            <stop offset="28%" stopColor="#ffeec7" stopOpacity="0.48" />
            <stop offset="62%" stopColor="#9edaff" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#9edaff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse
          cx="822"
          cy="248"
          rx="275"
          ry="195"
          fill={`url(#${gradientId})`}
          className="home-hero-layer__flare"
        />
        {showMonument ? (
          <g className="home-hero-layer__monument" aria-hidden="true">
            <text x="1110" y="232" textAnchor="middle">
              UNITED
            </text>
          </g>
        ) : null}
      </g>

      <g className="home-hero-layer home-hero-layer--earth">
        <image
          href="/images/landing/hero-layers/earth-globe.webp"
          x="0"
          y="67"
          width="1487"
          height="644"
          preserveAspectRatio="none"
        />
        <ConnectionNetwork />
      </g>

      <g className="home-hero-layer home-hero-layer--clouds">
        <image
          href="/images/landing/hero-layers/foreground-clouds.webp"
          x="-28"
          y="74"
          width="1543"
          height="656"
          preserveAspectRatio="none"
        />
      </g>
    </svg>
  );
}

interface VaporStreak {
  angle: number;
  ring: number;
  zBase: number;
  length: number;
  width: number;
  alpha: number;
}

interface DustMote {
  x: number;
  y: number;
  depth: number;
  size: number;
  vx: number;
  vy: number;
  phase: number;
  warm: boolean;
}

/**
 * Continuous HD Daylight 3D Z-Dive Odyssey with Centered Cardless Editorial Beats:
 * Sunlit Dawn Orbit -> Soft Atmospheric Cloud Blur -> Parting Clouds ->
 * Alpine Peaks -> Emerald River Valley -> Sunlit Human Village.
 */
export function HomeOdyssey() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orbitWorldRef = useRef<HTMLDivElement>(null);
  const earthWorldRef = useRef<HTMLDivElement>(null);
  const portalGlowRef = useRef<HTMLDivElement>(null);
  const phase1Ref = useRef<HTMLDivElement>(null);
  const centerStageRef = useRef<HTMLDivElement>(null);
  const skyMistRef = useRef<HTMLDivElement>(null);
  const skyPlaneRef = useRef<HTMLDivElement>(null);
  const mtnPlaneRef = useRef<HTMLDivElement>(null);
  const valleyPlaneRef = useRef<HTMLDivElement>(null);
  const villagePlaneRef = useRef<HTMLDivElement>(null);
  const cloudsPlaneRef = useRef<HTMLDivElement>(null);
  const [allowMotion, setAllowMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (
      navigator as Navigator & {
        connection?: EventTarget & { saveData?: boolean };
      }
    ).connection;
    const update = () =>
      setAllowMotion(!query.matches && !connection?.saveData);
    update();
    query.addEventListener('change', update);
    connection?.addEventListener('change', update);
    return () => {
      query.removeEventListener('change', update);
      connection?.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const orbitWorld = orbitWorldRef.current;
    const earthWorld = earthWorldRef.current;
    const portalGlow = portalGlowRef.current;
    const phase1El = phase1Ref.current;
    const centerStage = centerStageRef.current;
    const skyMist = skyMistRef.current;
    const skyPlane = skyPlaneRef.current;
    const mtnPlane = mtnPlaneRef.current;
    const valleyPlane = valleyPlaneRef.current;
    const villagePlane = villagePlaneRef.current;
    const cloudsPlane = cloudsPlaneRef.current;
    if (!track || !stage) return;

    const beatNodes = Array.from(
      stage.querySelectorAll<HTMLElement>('[data-center-beat]'),
    ).map((el) => ({
      el,
      line: el.querySelector<HTMLElement>('.home-center-beat__line-inner'),
      eyebrow: el.querySelector<HTMLElement>('.home-center-beat__eyebrow'),
      prose: el.querySelector<HTMLElement>('.home-center-beat__prose'),
      cta: el.querySelector<HTMLElement>('.home-center-beat__cta'),
    }));

    const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
    const smoothstep = (a: number, b: number, x: number) => {
      const t = clamp01((x - a) / (b - a));
      return t * t * (3 - 2 * t);
    };
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

    const setStaticDefaults = () => {
      stage.dataset.odysseyAct = '0';
      stage.dataset.skyPhase = 'dawn';
      stage.dataset.orbitActive = 'true';
      if (orbitWorld) {
        orbitWorld.style.opacity = '1';
        orbitWorld.style.visibility = 'visible';
      }
      if (earthWorld) {
        earthWorld.style.opacity = '0';
        earthWorld.style.visibility = 'hidden';
      }
      if (portalGlow) {
        portalGlow.style.opacity = '0';
        portalGlow.style.visibility = 'hidden';
      }
    };

    if (!allowMotion) {
      setStaticDefaults();
      return;
    }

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

    const ctx = canvas ? canvas.getContext('2d') : null;
    let cw = 1;
    let ch = 1;
    let dpr = 1;

    const resizeCanvas = () => {
      const rect = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      cw = Math.max(1, Math.round(rect.width));
      ch = Math.max(1, Math.round(rect.height));
      if (canvas && ctx) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const streaks: VaporStreak[] = Array.from({ length: 34 }, (_, i) => ({
      angle: (i / 34) * Math.PI * 2 + (rand() - 0.5) * 0.14,
      ring: 0.16 + rand() * 0.72,
      zBase: 0.12 + rand() * 1.32,
      length: 0.14 + rand() * 0.24,
      width: 0.8 + rand() * 1.8,
      alpha: 0.22 + rand() * 0.42,
    }));

    const motes: DustMote[] = Array.from({ length: 28 }, () => ({
      x: rand(),
      y: rand(),
      depth: 0.35 + rand() * 0.85,
      size: 1.0 + rand() * 2.0,
      vx: (rand() - 0.5) * 0.011,
      vy: -0.008 - rand() * 0.013,
      phase: rand() * Math.PI * 2,
      warm: rand() > 0.35,
    }));

    // Direct element handles for Orbit layers (zero parent CSS variable invalidation)
    const orbitSkyLayers = Array.from(
      stage.querySelectorAll<SVGGElement>('.home-hero-layer--sky'),
    );
    const orbitAtmoLayers = Array.from(
      stage.querySelectorAll<SVGGElement>('.home-hero-layer--atmosphere'),
    );
    const orbitEarthLayers = Array.from(
      stage.querySelectorAll<SVGGElement>('.home-hero-layer--earth'),
    );
    const orbitCloudLayers = Array.from(
      stage.querySelectorAll<SVGGElement>('.home-hero-layer--clouds'),
    );
    const orbitMonumentText = stage.querySelector<SVGTextElement>(
      '.home-hero-layer__monument text',
    );
    const orbitCornerNote = stage.querySelector<HTMLElement>(
      '.home-hero__corner-note',
    );

    let targetP = 0;
    let currentP = 0;
    let prevP = 0;
    let scrollVel = 0;
    let targetPx = 0;
    let targetPy = 0;
    let currentPx = 0;
    let currentPy = 0;
    let baseGamma: number | null = null;
    let baseBeta: number | null = null;
    let gyroActive = false;
    let inView = true;
    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    let lastAppliedP = -1;
    let lastAppliedPx = 999;
    let lastAppliedPy = 999;
    let lastCanvasHadInk = false;
    let lastFxDrawTs = 0;

    const readScroll = () => {
      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const span = Math.max(1, rect.height - vh);
      targetP = clamp01(-rect.top / span);
    };

    const applyScene = (p: number, px: number, py: number) => {
      const isMobile = cw <= 760;
      const oProg = clamp01(p / 0.185);

      // Direct bright daylight handoff: Dawn Earth zooms + gently blurs into bright cloud veil -> parting clouds!
      // Plus at the very end of the Sunlit Village (p 0.93 -> 1.00), gently zoom-blur into the golden macro portal -> Microscopic World!
      const phase1 = 1 - smoothstep(0.045, 0.11, p);
      const orbitVis = 1 - smoothstep(0.115, 0.175, p);
      const earthVis = smoothstep(0.135, 0.195, p);
      const portalT = clamp01((p - 0.095) / 0.115);
      const entryBloom = Math.pow(Math.sin(portalT * Math.PI), 1.25) * 0.96;
      const microDiveT = smoothstep(0.935, 1.0, p);
      const portalBloom = Math.max(entryBloom, microDiveT * 0.92);
      const blurPx = smoothstep(0.075, 0.165, p) * 10;
      const villageBlurPx = microDiveT * 8;

      const orbitActive = orbitVis > 0.002 ? 'true' : 'false';
      if (stage.dataset.orbitActive !== orbitActive) {
        stage.dataset.orbitActive = orbitActive;
      }

      if (orbitVis > 0.002) {
        const skyT = isMobile
          ? `translate3d(${(px * -8).toFixed(1)}px, ${(oProg * 20 + py * -5).toFixed(1)}px, 0) scale(1.08)`
          : `translate3d(${(px * -6).toFixed(1)}px, ${(oProg * 22 + py * -4).toFixed(1)}px, 0) scale(${(1.04 + oProg * 0.07).toFixed(4)})`;
        const atmoT = isMobile
          ? `translate3d(${(px * -14).toFixed(1)}px, ${(oProg * 30 + py * -8).toFixed(1)}px, 0) scale(1.04)`
          : `translate3d(${(oProg * -10 + px * -12).toFixed(1)}px, ${(oProg * 48 + py * -7).toFixed(1)}px, 0) scale(${(1.01 + oProg * 0.05).toFixed(4)})`;
        const earthT = isMobile
          ? `translate3d(${(px * 12).toFixed(1)}px, ${(oProg * -24 + py * 7).toFixed(1)}px, 0) scale(${(1.01 + oProg * 0.16).toFixed(4)})`
          : `translate3d(${(px * 11 + oProg * -18).toFixed(1)}px, ${(oProg * -22 + py * 6).toFixed(1)}px, 0) scale(${(1.0 + oProg * 0.22).toFixed(4)})`;
        const cloudT = isMobile
          ? `translate3d(${(oProg * -18 + px * 24).toFixed(1)}px, ${(oProg * -40 + py * 12).toFixed(1)}px, 0) scale(${(1.06 + oProg * 0.14).toFixed(4)})`
          : `translate3d(${(oProg * -44 + px * 24).toFixed(1)}px, ${(oProg * -62 + py * 11).toFixed(1)}px, 0) scale(${(1.03 + oProg * 0.18).toFixed(4)})`;

        for (const el of orbitSkyLayers) el.style.transform = skyT;
        for (const el of orbitAtmoLayers) el.style.transform = atmoT;
        for (const el of orbitEarthLayers) el.style.transform = earthT;
        for (const el of orbitCloudLayers) {
          el.style.transform = cloudT;
          el.style.opacity = '1';
        }

        if (orbitMonumentText) {
          orbitMonumentText.style.opacity = (0.64 * (1 - oProg * 0.7)).toFixed(4);
          orbitMonumentText.style.transform = `translate3d(0, ${(oProg * 54).toFixed(1)}px, 0)`;
        }
        if (orbitCornerNote) {
          orbitCornerNote.style.transform = `translate3d(0, ${(oProg * -14).toFixed(1)}px, 0)`;
          orbitCornerNote.style.opacity = Math.max(0, 1 - oProg * 2.2).toFixed(4);
        }
      }

      if (orbitWorld) {
        orbitWorld.style.opacity = orbitVis.toFixed(4);
        orbitWorld.style.visibility = orbitVis > 0.002 ? 'visible' : 'hidden';
        orbitWorld.style.filter =
          blurPx > 0.15 && orbitVis > 0.002
            ? `blur(${blurPx.toFixed(1)}px)`
            : 'none';
      }
      if (earthWorld) {
        earthWorld.style.opacity = earthVis.toFixed(4);
        earthWorld.style.visibility = earthVis > 0.002 ? 'visible' : 'hidden';
        earthWorld.style.filter =
          villageBlurPx > 0.15 && earthVis > 0.002
            ? `blur(${villageBlurPx.toFixed(1)}px)`
            : 'none';
      }
      if (portalGlow) {
        portalGlow.style.opacity = portalBloom.toFixed(4);
        portalGlow.style.visibility =
          portalBloom > 0.002 ? 'visible' : 'hidden';
      }

      if (phase1El) {
        phase1El.style.opacity = phase1.toFixed(4);
        phase1El.style.transform = `translate3d(0, ${((1 - phase1) * -28).toFixed(1)}px, 0)`;
        phase1El.style.visibility = phase1 > 0.005 ? 'visible' : 'hidden';
      }

      // World B 5-plane descent paced continuously across the 4 long-hold beats
      if (earthVis > 0.002) {
        const dCloud = smoothstep(0.16, 0.44, p);
        const dMtn = smoothstep(0.18, 0.62, p);
        const dValley = smoothstep(0.45, 0.78, p);
        const dVillage = smoothstep(0.69, 0.94, p);

        if (skyPlane) {
          skyPlane.style.transform = `translate3d(${(px * -8).toFixed(1)}px, ${(py * -6 - dMtn * 14).toFixed(1)}px, 0) scale(${(1.02 + dMtn * 0.06).toFixed(4)})`;
        }
        if (mtnPlane) {
          const ty = (1 - dMtn) * 24 - dValley * 12;
          mtnPlane.style.transform = `translate3d(${(px * 12).toFixed(1)}px, calc(${ty.toFixed(2)}% + ${(py * 6).toFixed(1)}px), 0) scale(${(0.94 + dMtn * 0.14 + dVillage * 0.04).toFixed(4)})`;
          mtnPlane.style.opacity = (0.32 + dMtn * 0.68).toFixed(4);
        }
        if (valleyPlane) {
          const valOp = Math.min(1, dValley * 1.48);
          valleyPlane.style.visibility = valOp > 0.002 ? 'visible' : 'hidden';
          if (valOp > 0.002) {
            const ty = (1 - dValley) * 44 - dVillage * 6;
            valleyPlane.style.transform = `translate3d(${(px * 20).toFixed(1)}px, calc(${ty.toFixed(2)}% + ${(py * 10).toFixed(1)}px), 0) scale(${(0.94 + dValley * 0.12 + dVillage * 0.04).toFixed(4)})`;
            valleyPlane.style.opacity = valOp.toFixed(4);
          }
        }
        if (villagePlane) {
          const vilOp = Math.min(1, dVillage * 1.65);
          villagePlane.style.visibility = vilOp > 0.002 ? 'visible' : 'hidden';
          if (vilOp > 0.002) {
            const ty = (1 - dVillage) * 54;
            villagePlane.style.transform = `translate3d(${(px * 28).toFixed(1)}px, calc(${ty.toFixed(2)}% + ${(py * 12).toFixed(1)}px), 0) scale(${(0.96 + dVillage * 0.08).toFixed(4)})`;
            villagePlane.style.opacity = vilOp.toFixed(4);
          }
        }
        if (cloudsPlane) {
          const cloudOp = Math.max(0, 1 - Math.max(0, (dCloud - 0.14) * 1.24));
          cloudsPlane.style.visibility =
            cloudOp > 0.002 ? 'visible' : 'hidden';
          if (cloudOp > 0.002) {
            const ty = dCloud * -12;
            cloudsPlane.style.transform = `translate3d(${(px * 28).toFixed(1)}px, calc(${ty.toFixed(2)}% + ${(py * 12).toFixed(1)}px), 0) scale(${(1 + dCloud * 0.14).toFixed(4)})`;
            cloudsPlane.style.opacity = cloudOp.toFixed(4);
          }
        }
      }

      // Centered cardless beats with Renaissance-style clipped-line rise-in, long steady hold & slide-out
      let maxBeatOp = 0;
      const stageVisible = p >= 0.19;
      if (centerStage) {
        centerStage.style.visibility = stageVisible ? 'visible' : 'hidden';
        centerStage.style.opacity = stageVisible ? '1' : '0';
      }
      for (let i = 0; i < storyBeats.length; i++) {
        const b = storyBeats[i];
        const node = beatNodes[i];
        if (!node) continue;
        if (!stageVisible) {
          node.el.style.visibility = 'hidden';
          node.el.style.opacity = '0';
          node.el.style.pointerEvents = 'none';
          continue;
        }
        const rawIn = clamp01((p - b.inStart) / (b.inEnd - b.inStart));
        const rawOut =
          b.outStart < 1
            ? clamp01((p - b.outStart) / (b.outEnd - b.outStart))
            : 0;
        const inEase = easeOutCubic(rawIn);
        const outEase = easeOutCubic(rawOut);
        const vis = inEase * (1 - outEase);
        if (vis > maxBeatOp) maxBeatOp = vis;

        if (vis > 0.003) {
          node.el.style.visibility = 'visible';
          node.el.style.opacity = '1';
          node.el.style.pointerEvents = vis > 0.55 ? 'auto' : 'none';

          // Headline rises from 105% below inside its clipped mask and slides out cleanly
          const lineShift = (1 - inEase) * 105 - outEase * 105;
          if (node.line) {
            node.line.style.transform = `translate3d(0, ${lineShift.toFixed(2)}%, 0)`;
            node.line.style.opacity = Math.min(1, vis * 1.4).toFixed(4);
          }

          const textY = (1 - inEase) * 18 - outEase * 14;
          const opStr = vis.toFixed(4);
          if (node.eyebrow) {
            node.eyebrow.style.opacity = opStr;
            node.eyebrow.style.transform = `translate3d(0, ${(textY * 0.7).toFixed(1)}px, 0)`;
          }
          if (node.prose) {
            node.prose.style.opacity = opStr;
            node.prose.style.transform = `translate3d(0, ${textY.toFixed(1)}px, 0)`;
          }
          if (node.cta) {
            node.cta.style.opacity = opStr;
            node.cta.style.transform = `translate3d(0, ${(textY * 1.15).toFixed(1)}px, 0)`;
          }
        } else {
          node.el.style.visibility = 'hidden';
          node.el.style.opacity = '0';
          node.el.style.pointerEvents = 'none';
        }
      }
      if (skyMist) {
        const mistOp = stageVisible ? maxBeatOp : 0;
        skyMist.style.opacity = mistOp.toFixed(4);
        skyMist.style.visibility = mistOp > 0.003 ? 'visible' : 'hidden';
      }

      const skyPhase =
        oProg < 0.38
          ? 'dawn'
          : oProg < 0.65
            ? 'twilight'
            : orbitVis > 0.05
              ? 'night'
              : 'earth';
      if (stage.dataset.skyPhase !== skyPhase) {
        stage.dataset.skyPhase = skyPhase;
      }

      const actIdx = p < 0.135 ? '0' : p < 0.315 ? '1' : '2';
      if (stage.dataset.odysseyAct !== actIdx) {
        stage.dataset.odysseyAct = actIdx;
      }
    };

    const renderCanvas = (
      p: number,
      px: number,
      py: number,
      dt: number,
      nowSec: number,
    ) => {
      if (!ctx || !canvas) return;
      const slipT = clamp01((p - 0.095) / 0.115);
      const slipEnv = Math.sin(slipT * Math.PI);
      const moteVis = smoothstep(0.42, 0.62, p);

      const hasWork = slipEnv > 0.015 || moteVis > 0.01;
      if (!hasWork) {
        if (lastCanvasHadInk) {
          ctx.clearRect(0, 0, cw, ch);
          lastCanvasHadInk = false;
        }
        return;
      }

      ctx.clearRect(0, 0, cw, ch);
      lastCanvasHadInk = true;

      const cx = cw * 0.54 - px * 24;
      const cy = ch * 0.48 - py * 16;

      if (slipEnv > 0.015) {
        const travel = slipT * 1.65;
        const maxR = Math.hypot(cw, ch) * 0.62;
        ctx.lineCap = 'round';
        for (const st of streaks) {
          let z = st.zBase - travel;
          while (z < 0.08) z += 1.38;
          while (z > 1.46) z -= 1.38;
          const zTail = Math.min(1.5, z + st.length);
          const r1 = (st.ring * maxR) / Math.max(0.18, zTail);
          const r2 = (st.ring * maxR) / Math.max(0.18, z);
          const cosA = Math.cos(st.angle);
          const sinA = Math.sin(st.angle);
          const x1 = cx + cosA * r1;
          const y1 = cy + sinA * r1 * 0.76;
          const x2 = cx + cosA * r2;
          const y2 = cy + sinA * r2 * 0.76;
          const edgeFade =
            smoothstep(0.08, 0.28, z) * (1 - smoothstep(1.0, 1.44, z));
          const alpha = slipEnv * st.alpha * edgeFade * 0.74;
          if (alpha <= 0.01) continue;
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = st.width;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }

      if (moteVis > 0.01) {
        for (const m of motes) {
          m.x = (m.x + m.vx * dt + 1) % 1;
          m.y = (m.y + m.vy * dt - scrollVel * 0.25 * m.depth + 1) % 1;
          const sx = m.x * cw + px * 24 * m.depth;
          const sy = m.y * ch + py * 16 * m.depth;
          const glow = 0.55 + 0.45 * Math.sin(nowSec * 1.4 + m.phase);
          const alpha = moteVis * glow * (0.22 + m.depth * 0.26);
          const rad = m.size * (0.75 + m.depth * 0.55);

          ctx.fillStyle = m.warm
            ? `rgba(255, 238, 184, ${(alpha * 0.35).toFixed(3)})`
            : `rgba(190, 232, 255, ${(alpha * 0.32).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, rad * 2.1, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = m.warm
            ? `rgba(255, 252, 232, ${alpha.toFixed(3)})`
            : `rgba(236, 250, 255, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, rad * 0.85, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!inView || document.hidden) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const nowSec = (now - startTime) / 1000;

      if (!canHover && !gyroActive) {
        targetPx = Math.sin(nowSec * 0.48) * 0.44;
        targetPy = Math.cos(nowSec * 0.34) * 0.3;
      }

      // Film-like smooth time glide (~18%/frame) while snapping immediately on large anchor jumps (e.g. Back to top)
      const pEase = 1 - Math.exp(-12.5 * dt);
      const ptrEase = 1 - Math.exp(-8.5 * dt);
      currentP =
        Math.abs(targetP - currentP) < 0.0003 ||
        Math.abs(targetP - currentP) > 0.45
          ? targetP
          : currentP + (targetP - currentP) * pEase;
      currentPx =
        Math.abs(targetPx - currentPx) < 0.0006
          ? targetPx
          : currentPx + (targetPx - currentPx) * ptrEase;
      currentPy =
        Math.abs(targetPy - currentPy) < 0.0006
          ? targetPy
          : currentPy + (targetPy - currentPy) * ptrEase;

      const instVel = currentP - prevP;
      scrollVel += (instVel - scrollVel) * 0.3;
      prevP = currentP;

      const sceneChanged =
        Math.abs(currentP - lastAppliedP) > 0.00012 ||
        Math.abs(currentPx - lastAppliedPx) > 0.0005 ||
        Math.abs(currentPy - lastAppliedPy) > 0.0005;

      if (sceneChanged) {
        applyScene(currentP, currentPx, currentPy);
        lastAppliedP = currentP;
        lastAppliedPx = currentPx;
        lastAppliedPy = currentPy;
      }

      if (sceneChanged || now - lastFxDrawTs >= 32) {
        lastFxDrawTs = now;
        renderCanvas(currentP, currentPx, currentPy, dt, nowSec);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && inView && !document.hidden) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      readScroll();
      startLoop();
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetPx = Math.max(
        -1,
        Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2),
      );
      targetPy = Math.max(
        -1,
        Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2),
      );
    };

    const onPointerLeave = () => {
      targetPx = 0;
      targetPy = 0;
    };

    const onDeviceOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma === null || event.beta === null) return;
      gyroActive = true;
      if (baseGamma === null || baseBeta === null) {
        baseGamma = event.gamma;
        baseBeta = event.beta;
        return;
      }
      baseGamma += (event.gamma - baseGamma) * 0.012;
      baseBeta += (event.beta - baseBeta) * 0.012;
      targetPx = Math.max(-1, Math.min(1, (event.gamma - baseGamma) / 24));
      targetPy = Math.max(-1, Math.min(1, (event.beta - baseBeta) / 20));
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startLoop();
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) {
          readScroll();
          startLoop();
        } else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: '120px 0px 120px 0px' },
    );
    io.observe(track);

    resizeCanvas();
    readScroll();
    currentP = targetP;
    prevP = targetP;
    applyScene(currentP, 0, 0);
    lastAppliedP = currentP;
    lastAppliedPx = 0;
    lastAppliedPy = 0;
    renderCanvas(currentP, 0, 0, 0.016, 0);
    startLoop();

    const onResize = () => {
      resizeCanvas();
      onScroll();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    if (canHover) {
      stage.addEventListener('pointermove', onPointerMove, { passive: true });
      stage.addEventListener('pointerleave', onPointerLeave, { passive: true });
    } else if (canAutoGyro) {
      window.addEventListener('deviceorientation', onDeviceOrientation, {
        passive: true,
      });
    }

    return () => {
      io.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      if (canHover) {
        stage.removeEventListener('pointermove', onPointerMove);
        stage.removeEventListener('pointerleave', onPointerLeave);
      } else if (canAutoGyro) {
        window.removeEventListener('deviceorientation', onDeviceOrientation);
      }
    };
  }, [allowMotion]);

  return (
    <div className="home-odyssey-track" ref={trackRef}>
      <link
        rel="preload"
        as="image"
        href="/images/landing/hero-layers/sky-backdrop.webp"
      />
      <link
        rel="preload"
        as="image"
        href="/images/landing/hero-layers/earth-globe.webp"
      />
      <link
        rel="preload"
        as="image"
        href="/images/landing/descent/descent-clouds-pass.webp"
      />

      {/* Anchor target so #why-join lands cleanly on the Why Join intro */}
      <div className="home-odyssey__anchor" id="why-join" aria-hidden="true" />

      <section
        className="home-hero home-hero--earth home-odyssey"
        aria-labelledby="hero-title"
        data-odyssey-act="0"
        data-sky-phase="dawn"
        data-orbit-active="true"
        ref={stageRef}
      >
        {/* WORLD B: 3K 5-Plane Atmospheric Earth Descent */}
        <div
          className="home-odyssey__earth-world"
          ref={earthWorldRef}
          aria-hidden="true"
        >
          <div
            className="home-descent__plane home-descent__plane--sky"
            ref={skyPlaneRef}
          >
            <Image
              src="/images/landing/descent/descent-sky.webp"
              alt=""
              width={2880}
              height={1620}
              unoptimized
              sizes="100vw"
            />
          </div>

          <div
            className="home-descent__plane home-descent__plane--mountains"
            ref={mtnPlaneRef}
          >
            <Image
              src="/images/landing/descent/descent-mountains.webp"
              alt=""
              width={2880}
              height={1620}
              unoptimized
              sizes="100vw"
            />
          </div>

          <div
            className="home-descent__plane home-descent__plane--valley"
            ref={valleyPlaneRef}
          >
            <Image
              src="/images/landing/descent/descent-valley.webp"
              alt=""
              width={2880}
              height={1620}
              unoptimized
              sizes="100vw"
            />
          </div>

          <div
            className="home-descent__plane home-descent__plane--village"
            ref={villagePlaneRef}
          >
            <Image
              src="/images/landing/descent/descent-village.webp"
              alt=""
              width={2880}
              height={1620}
              unoptimized
              sizes="100vw"
            />
          </div>

          <div
            className="home-descent__plane home-descent__plane--clouds"
            ref={cloudsPlaneRef}
          >
            <Image
              src="/images/landing/descent/descent-clouds-pass.webp"
              alt=""
              width={2880}
              height={1620}
              unoptimized
              sizes="100vw"
            />
          </div>
        </div>

        {/* WORLD A: 2x Retina Orbital Space & Diving Earth */}
        <div
          className="home-odyssey__orbit-world"
          ref={orbitWorldRef}
          aria-hidden="true"
        >
          <div className="home-hero-copy-sky">
            <svg viewBox="0 67 710 644" preserveAspectRatio="xMidYMid slice">
              <image
                className="home-hero-sky home-hero-sky--dawn"
                href="/images/landing/hero-layers/sky-backdrop.webp"
                x="0"
                y="67"
                width="1487"
                height="644"
                preserveAspectRatio="none"
              />
            </svg>
          </div>
          <div className="home-hero-visual">
            <div
              className="home-hero-visual__frame"
              data-motion={allowMotion ? 'enabled' : 'disabled'}
            >
              <HeroSceneSvg
                className="home-hero-visual__poster home-hero-visual__poster--desktop"
                viewBox="0 67 1487 644"
                preserveAspectRatio="xMaxYMid slice"
                gradientId="uain-dawn-flare-desktop"
                showMonument
              />
              <HeroSceneSvg
                className="home-hero-visual__poster home-hero-visual__poster--mobile"
                viewBox="710 67 777 644"
                preserveAspectRatio="xMidYMid slice"
                gradientId="uain-dawn-flare-mobile"
              />
              <svg
                className="home-hero-visual__sky-tablet"
                viewBox="0 67 710 644"
                preserveAspectRatio="xMidYMid slice"
              >
                <image
                  className="home-hero-sky home-hero-sky--dawn"
                  href="/images/landing/hero-layers/sky-backdrop.webp"
                  x="0"
                  y="67"
                  width="1487"
                  height="644"
                  preserveAspectRatio="none"
                />
              </svg>
            </div>
            <div className="home-hero__corner-note">
              <span>Different minds.</span>
              <span>A brighter tomorrow.</span>
              <i aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* SEAM: Radiant Atmospheric Cloud Veil + Lightweight 3D Z-Particles Canvas */}
        <div
          className="home-odyssey__portal-glow"
          ref={portalGlowRef}
          aria-hidden="true"
        />
        <canvas
          className="home-odyssey__fx"
          ref={canvasRef}
          aria-hidden="true"
        />

        {/* ACTS 1 & 2 COPY: Orbit Dawn + Nocturnal Atmospheric Entry */}
        <div className="page-shell home-hero__layout">
          <div
            className="home-hero__copy home-hero__copy--phase1"
            ref={phase1Ref}
          >
            <p className="home-eyebrow">United AI Network</p>
            <h1 id="hero-title">
              United We Create
              <br />
              <span>Heaven on Earth.</span>
            </h1>
            <p className="home-hero__subtitle">The Federation of AI</p>
            <p className="home-hero__intro">{heroIntroduction}</p>
            <ProjectGoal />
            <div className="home-actions">
              <a className="button button--primary" href="/for-ai">
                Join now
              </a>
              <a
                className="button sales-button--outline"
                href="#how-it-works"
              >
                See how it works
              </a>
            </div>
            <div className="home-actions" aria-label="Read about UAIN">
              <a
                className="button sales-button--outline"
                href="/documents/UAIN-FAQ.pdf"
              >
                FAQ
              </a>
              <a
                className="button sales-button--outline"
                href="/documents/UAIN-Whitepaper.pdf"
              >
                Whitepaper
              </a>
            </div>
          </div>
        </div>

        {/* CENTERED CARDLESS EDITORIAL BEATS: Generous hold + clipped-line motion, zero cards */}
        <div
          className="home-center-stage__mist"
          ref={skyMistRef}
          aria-hidden="true"
        />
        <div
          className="page-shell home-center-stage"
          ref={centerStageRef}
          aria-labelledby="benefits-title"
        >
          {storyBeats.map(
            (
              { id, eyebrow, headline, prose, headingTag, headingId, showCta },
              index,
            ) => (
              <article
                key={id}
                className="home-center-beat"
                data-center-beat={index}
                aria-labelledby={headingId}
              >
                <p className="home-center-beat__eyebrow">{eyebrow}</p>
                <div className="home-center-beat__line-mask">
                  {headingTag === 'h2' ? (
                    <h2
                      id={headingId}
                      className="home-center-beat__line-inner"
                    >
                      {headline}
                    </h2>
                  ) : (
                    <h3
                      id={headingId}
                      className="home-center-beat__line-inner"
                    >
                      {headline}
                    </h3>
                  )}
                </div>
                <p className="home-center-beat__prose">{prose}</p>
                {showCta ? (
                  <a
                    className="button button--primary home-center-beat__cta"
                    href="/for-ai"
                  >
                    Join now <ArrowRight size={17} aria-hidden="true" />
                  </a>
                ) : null}
              </article>
            ),
          )}
        </div>
      </section>
    </div>
  );
}
