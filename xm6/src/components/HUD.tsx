'use client';

import { CHAPTERS } from './ScrollNarrative';

interface HUDProps {
    progress: number;       // 0..1
    frameIndex: number;     // current displayed frame 1-based
    totalFrames: number;
    isReady: boolean;
}

const CHAPTER_LABELS = CHAPTERS.map((c, i) => ({
    id: c.id,
    label: `Act ${['I', 'II', 'III', 'IV', 'V'][i]}`,
    startPct: c.startPct,
    endPct: c.endPct,
}));

export default function HUD({ progress, frameIndex, totalFrames, isReady }: HUDProps) {
    const pct = progress * 100;
    const showScrollHint = pct < 7;

    const currentChapterIdx = CHAPTER_LABELS.findIndex(
        (ch) => pct >= ch.startPct && pct <= ch.endPct
    );
    const chapterIdx = currentChapterIdx >= 0 ? currentChapterIdx : CHAPTER_LABELS.length - 1;

    const baseStyle: React.CSSProperties = {
        opacity: isReady ? 1 : 0,
        transition: 'opacity 0.9s ease',
    };

    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                zIndex: 20,
                pointerEvents: 'none',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: 'clamp(20px, 3.5vw, 44px)',
            }}
        >
            {/* ── TOP ROW ─────────────────────────────────────────────────── */}
            <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                ...baseStyle,
            }}>
                {/* Brand */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span
                        style={{
                            fontFamily: 'var(--font-space-grotesk, "Space Grotesk", sans-serif)',
                            fontSize: '11px',
                            fontWeight: 400,
                            letterSpacing: '0.3em',
                            textTransform: 'uppercase',
                            color: 'rgba(255,255,255,0.85)',
                        }}
                    >
                        Sony
                    </span>
                    <span
                        style={{
                            fontFamily: 'var(--font-inter, "Inter", sans-serif)',
                            fontSize: '9px',
                            fontWeight: 300,
                            letterSpacing: '0.18em',
                            textTransform: 'uppercase',
                            color: 'rgba(255,255,255,0.32)',
                        }}
                    >
                        WH‑1000XM6
                    </span>
                </div>

                {/* Timeline progress */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                    <span style={{
                        fontSize: '8px',
                        fontWeight: 300,
                        letterSpacing: '0.2em',
                        textTransform: 'uppercase',
                        color: 'rgba(255,255,255,0.28)',
                    }}>
                        Timeline
                    </span>
                    <div className="progress-track">
                        <div
                            className="progress-fill"
                            style={{ width: `${pct.toFixed(1)}%` }}
                        />
                    </div>
                    <span style={{
                        fontFamily: 'var(--font-space-grotesk, "Space Grotesk", sans-serif)',
                        fontSize: '10px',
                        fontWeight: 300,
                        letterSpacing: '0.1em',
                        color: 'rgba(255,255,255,0.18)',
                    }}>
                        {String(frameIndex).padStart(3, '0')} / {totalFrames}
                    </span>
                </div>
            </div>

            {/* ── BOTTOM ROW ──────────────────────────────────────────────── */}
            <div style={{
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                ...baseStyle,
            }}>
                {/* Current chapter */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div className="hairline" />
                    <span style={{
                        fontSize: '8px',
                        fontWeight: 300,
                        letterSpacing: '0.22em',
                        textTransform: 'uppercase',
                        color: 'rgba(255,255,255,0.3)',
                    }}>
                        {CHAPTER_LABELS[chapterIdx]?.label}
                    </span>
                </div>

                {/* Chapter dots + scroll hint */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                    {/* Scroll hint */}
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '8px',
                        opacity: showScrollHint ? 0.8 : 0,
                        transition: 'opacity 0.6s ease',
                    }}>
                        <span style={{
                            fontSize: '8px',
                            fontWeight: 300,
                            letterSpacing: '0.24em',
                            textTransform: 'uppercase',
                            color: 'rgba(255,255,255,0.22)',
                        }}>
                            Scroll
                        </span>
                        <div className="scroll-line" />
                    </div>

                    {/* Chapter dots */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }}>
                        {CHAPTER_LABELS.map((ch, i) => (
                            <div
                                key={ch.id}
                                className={`chapter-dot ${i === chapterIdx ? 'active' : ''}`}
                                title={ch.label}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
