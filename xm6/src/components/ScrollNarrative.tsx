'use client';

import { useEffect, useRef, useState } from 'react';

// ─── Chapter config ─────────────────────────────────────────────────────────
export interface Chapter {
    id: string;
    startPct: number;  // scroll % this panel enters
    endPct: number;    // scroll % this panel exits
    eyebrow?: string;
    headline: string;
    sub?: string;
    body?: string;
    align?: 'left' | 'right' | 'center';
    valign?: 'top' | 'center' | 'bottom';
    tag?: string;       // small product spec tag
}

export const CHAPTERS: Chapter[] = [
    {
        id: 'hero',
        startPct: 0,
        endPct: 18,
        eyebrow: 'Sony WH‑1000XM6',
        headline: 'Silence, Perfected.',
        sub: 'The next evolution in sound.',
        body: 'Industry-leading noise cancellation meets next-generation acoustic engineering. The world disappears. The music remains.',
        align: 'left',
        valign: 'bottom',
    },
    {
        id: 'separation',
        startPct: 18,
        endPct: 38,
        eyebrow: 'Architecture',
        headline: 'Every component\nhas a purpose.',
        body: 'Thirty-seven precision-engineered parts, assembled into a single, unified acoustic instrument. Zero tolerance for compromise.',
        align: 'right',
        valign: 'bottom',
        tag: '37 components',
    },
    {
        id: 'precision',
        startPct: 40,
        endPct: 60,
        eyebrow: 'Acoustic Engineering',
        headline: 'The engine\nbehind the silence.',
        body: 'Dual noise sensor technology with Integrated Processor V2 — capturing and neutralising ambient noise across all frequencies.',
        align: 'left',
        valign: 'center',
        tag: '30mm driver',
    },
    {
        id: 'performance',
        startPct: 62,
        endPct: 80,
        eyebrow: 'Flagship Performance',
        headline: '30 hours.\nZero compromises.',
        body: 'With Quick Charge technology, 3 minutes of charging delivers 180 minutes of listening. Precision power management, engineered for endurance.',
        align: 'right',
        valign: 'center',
        tag: '30h battery',
    },
    {
        id: 'reassembly',
        startPct: 82,
        endPct: 100,
        eyebrow: 'WH‑1000XM6',
        headline: 'Assembled.\nPerfected. Yours.',
        body: 'The culmination of Sony\'s acoustic mastery. Every surface, every curve, every component — resolved into one coherent statement.',
        align: 'center',
        valign: 'bottom',
        tag: 'Available now',
    },
];

// ─── Framer-motion-style animated text block ─────────────────────────────────
interface TextBlockProps {
    chapter: Chapter;
    visible: boolean;
}

function TextBlock({ chapter, visible }: TextBlockProps) {
    const alignClass =
        chapter.align === 'right' ? 'items-end text-right' :
            chapter.align === 'center' ? 'items-center text-center' :
                'items-start text-left';

    const valignClass =
        chapter.valign === 'top' ? 'justify-start pt-[12vh]' :
            chapter.valign === 'center' ? 'justify-center' :
                'justify-end pb-[9vh]';

    const state = visible ? 'reveal-visible' : 'reveal-enter';

    return (
        <div
            className={`text-panel ${valignClass}`}
            aria-hidden={!visible}
        >
            <div className={`flex flex-col gap-4 stagger ${alignClass} max-w-[480px] ${chapter.align === 'right' ? 'ml-auto mr-[5vw]' :
                    chapter.align === 'center' ? 'mx-auto' :
                        'ml-[5vw]'
                }`}>
                {chapter.eyebrow && (
                    <div className={`text-eyebrow ${state}`}>
                        {chapter.eyebrow}
                    </div>
                )}
                <h2
                    className={`text-headline-sm ${state}`}
                    style={{ whiteSpace: 'pre-line' }}
                >
                    {chapter.headline}
                </h2>
                {chapter.sub && (
                    <p className={`text-body-lg font-light italic opacity-60 ${state}`}>
                        {chapter.sub}
                    </p>
                )}
                {chapter.body && (
                    <p className={`text-body-lg ${state}`}>
                        {chapter.body}
                    </p>
                )}
                {chapter.tag && (
                    <div className={`flex ${chapter.align === 'right' ? 'justify-end' : chapter.align === 'center' ? 'justify-center' : 'justify-start'} ${state}`}>
                        <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '6px 14px',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '999px',
                            fontSize: '9px',
                            fontWeight: 400,
                            letterSpacing: '0.2em',
                            textTransform: 'uppercase',
                            color: 'rgba(255,255,255,0.38)',
                            backdropFilter: 'blur(8px)',
                            background: 'rgba(255,255,255,0.03)',
                        }}>
                            <span style={{
                                width: '4px',
                                height: '4px',
                                borderRadius: '50%',
                                background: 'rgba(255,255,255,0.5)',
                            }} />
                            {chapter.tag}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}

// ─── Main narrative component ─────────────────────────────────────────────────
interface ScrollNarrativeProps {
    progress: number; // 0..1
}

export default function ScrollNarrative({ progress }: ScrollNarrativeProps) {
    const pct = progress * 100;

    return (
        <>
            {CHAPTERS.map((ch) => {
                const inRange = pct >= ch.startPct && pct <= ch.endPct;
                return (
                    <TextBlock key={ch.id} chapter={ch} visible={inRange} />
                );
            })}
        </>
    );
}
