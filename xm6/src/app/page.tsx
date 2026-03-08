'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Lenis from 'lenis';
import CanvasSequence from '@/components/CanvasSequence';
import ScrollNarrative from '@/components/ScrollNarrative';
import Loader from '@/components/Loader';
import NoiseGrain from '@/components/NoiseGrain';
import HUD from '@/components/HUD';

// ─── Config (keep SCROLL_HEIGHT_VH in sync with CanvasSequence.tsx) ───────────
const TOTAL_FRAMES = 99;
const SCROLL_HEIGHT = '2000vh';

// ─── Easing (mirror of CanvasSequence — for HUD frame counter) ────────────────
function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function HomePage() {
  // ── Shared ref: Lenis writes here every RAF tick; Canvas reads it directly ──
  const scrollProgressRef = useRef<number>(0);

  // ── React state — only for HUD / narrative (updated at lower frequency) ─────
  const [uiProgress, setUiProgress] = useState(0);     // 0..1
  const [loadPct, setLoadPct] = useState(0);     // 0..100
  const [isReady, setIsReady] = useState(false);
  const [frameIdx, setFrameIdx] = useState(1);

  const trackRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // ─── Lenis setup ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.6,           // seconds to decelerate — longer = silkier
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // expo-out
      smoothWheel: true,
      touchMultiplier: 1.5,
      infinite: false,
    });
    lenisRef.current = lenis;

    // UI update throttle — only sets React state every ~6 frames (≈100ms)
    let uiTick = 0;

    function raf(time: number) {
      lenis.raf(time);

      // ── Write smoothed progress to shared ref (zero-cost, no React) ────────
      const track = trackRef.current;
      if (track) {
        const scrollMax = track.scrollHeight - window.innerHeight;
        const raw = scrollMax > 0
          ? Math.max(0, Math.min(1, lenis.scroll / scrollMax))
          : 0;
        scrollProgressRef.current = raw;

        // ── Lazy React state — 1 in 6 ticks (≈10fps update for UI) ──────────
        if (++uiTick % 6 === 0) {
          setUiProgress(raw);
          const eased = easeInOutCubic(raw);
          setFrameIdx(Math.max(1, Math.round(eased * (TOTAL_FRAMES - 1)) + 1));
        }
      }

      requestAnimationFrame(raf);
    }

    const rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [scrollProgressRef]);

  const handleLoadProgress = useCallback((pct: number) => {
    setLoadPct(pct);
  }, []);

  const handleReady = useCallback(() => {
    setIsReady(true);
  }, []);

  return (
    <>
      {/* Film grain */}
      <NoiseGrain />

      {/* Loader */}
      <Loader progress={loadPct} isReady={isReady} />

      {/* ── Scroll track ─────────────────────────────────────────────────────── */}
      <div
        ref={trackRef}
        style={{ position: 'relative', width: '100%', height: SCROLL_HEIGHT }}
      >
        {/* Sticky stage — pinned for the full scroll distance */}
        <div
          style={{
            position: 'sticky',
            top: 0,
            width: '100%',
            height: '100vh',
            overflow: 'hidden',
            background: '#0b0b0d',
          }}
        >
          {/* GPU canvas — reads scrollProgressRef internally, no prop update */}
          <CanvasSequence
            scrollProgressRef={scrollProgressRef}
            onLoad={handleLoadProgress}
            onReady={handleReady}
          />

          {/* Cinematic vignette */}
          <div className="vignette-overlay" />

          {/* Warm ambient bloom at mid-scroll */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              zIndex: 1,
              opacity: uiProgress > 0.35 && uiProgress < 0.8 ? 0.6 : 0,
              transition: 'opacity 1.8s ease',
              background:
                'radial-gradient(ellipse 55% 45% at 50% 50%, rgba(170,155,130,0.052) 0%, transparent 70%)',
            }}
          />

          {/* Copywriting narrative */}
          <ScrollNarrative progress={uiProgress} />

          {/* HUD chrome */}
          <HUD
            progress={uiProgress}
            frameIndex={frameIdx}
            totalFrames={TOTAL_FRAMES}
            isReady={isReady}
          />
        </div>
      </div>

      {/* Post-scroll outro */}
      <OutroSection />
    </>
  );
}

// ─── Outro section ────────────────────────────────────────────────────────────
function OutroSection() {
  return (
    <section
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100vh',
        background: '#0b0b0d',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '13vh 6vw',
        gap: '64px',
        overflow: 'hidden',
      }}
    >
      {/* Top hairline */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: '10%',
        right: '10%',
        height: '1px',
        background:
          'linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent)',
      }} />

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '32px',
        textAlign: 'center',
        maxWidth: '640px',
      }}>
        <span style={{
          fontSize: '9px',
          fontWeight: 400,
          letterSpacing: '0.28em',
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.28)',
        }}>
          Sony Electronics
        </span>

        <h2 style={{
          fontFamily: 'var(--font-space-grotesk, "Space Grotesk", sans-serif)',
          fontSize: 'clamp(2rem, 5vw, 4.5rem)',
          fontWeight: 300,
          letterSpacing: '-0.025em',
          lineHeight: 1.06,
          color: 'rgba(255,255,255,0.9)',
        }}>
          Hear everything.<br />
          <em style={{ color: 'rgba(255,255,255,0.4)', fontStyle: 'italic', fontWeight: 200 }}>
            Tuned out nothing.
          </em>
        </h2>

        <p style={{
          fontSize: 'clamp(0.82rem, 1.1vw, 1rem)',
          fontWeight: 300,
          lineHeight: 1.8,
          color: 'rgba(255,255,255,0.37)',
          maxWidth: '38ch',
        }}>
          The WH‑1000XM6. Sony&rsquo;s most advanced wireless
          noise-cancelling headphones. Designed without compromise,
          for listeners without limits.
        </p>

        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <a
            href="#"
            aria-label="Explore WH-1000XM6"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              padding: '14px 32px',
              background: 'rgba(255,255,255,0.92)',
              color: '#0b0b0d',
              borderRadius: '2px',
              fontSize: '11px',
              fontWeight: 500,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              textDecoration: 'none',
              transition: 'background 0.3s ease, transform 0.3s ease',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.background = '#ffffff';
              (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,255,255,0.92)';
              (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(0)';
            }}
          >
            Explore
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2 6h8M7 3l3 3-3 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <a
            href="#"
            aria-label="Buy WH-1000XM6"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              padding: '14px 32px',
              background: 'transparent',
              color: 'rgba(255,255,255,0.55)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '2px',
              fontSize: '11px',
              fontWeight: 400,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              textDecoration: 'none',
              transition: 'color 0.3s ease, border-color 0.3s ease, transform 0.3s ease',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.9)';
              (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(255,255,255,0.35)';
              (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.55)';
              (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(255,255,255,0.12)';
              (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(0)';
            }}
          >
            Buy now
          </a>
        </div>
      </div>

      {/* Spec grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '1px',
        width: '100%',
        maxWidth: '780px',
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.05)',
        borderRadius: '4px',
        overflow: 'hidden',
      }}>
        {[
          { value: '30h', label: 'Battery life' },
          { value: '37', label: 'Precision parts' },
          { value: '8K', label: 'Render fidelity' },
          { value: 'V2', label: 'Integrated processor' },
        ].map(({ value, label }) => (
          <div key={label} style={{
            background: '#0b0b0d',
            padding: '28px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            alignItems: 'center',
            textAlign: 'center',
          }}>
            <span style={{
              fontFamily: 'var(--font-space-grotesk, "Space Grotesk", sans-serif)',
              fontSize: 'clamp(1.4rem, 3vw, 2.4rem)',
              fontWeight: 300,
              color: 'rgba(255,255,255,0.78)',
              letterSpacing: '-0.02em',
            }}>
              {value}
            </span>
            <span style={{
              fontSize: '9px',
              fontWeight: 300,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.25)',
            }}>
              {label}
            </span>
          </div>
        ))}
      </div>

      <p style={{
        fontSize: '9px',
        fontWeight: 300,
        letterSpacing: '0.1em',
        color: 'rgba(255,255,255,0.12)',
        textAlign: 'center',
        maxWidth: '420px',
        lineHeight: 1.8,
      }}>
        WH‑1000XM6 — A scrollytelling experience crafted for demonstration purposes.
        All product imagery is proprietary to Sony Group Corporation.
      </p>
    </section>
  );
}
