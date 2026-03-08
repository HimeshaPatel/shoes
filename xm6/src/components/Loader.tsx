'use client';

import { useEffect, useRef, useState } from 'react';

interface LoaderProps {
    progress: number; // 0–100
    isReady: boolean;
}

export default function Loader({ progress, isReady }: LoaderProps) {
    const [hidden, setHidden] = useState(false);

    useEffect(() => {
        if (isReady) {
            // Allow a brief moment for the canvas to draw frame 1 before fading out
            const t = setTimeout(() => setHidden(true), 600);
            return () => clearTimeout(t);
        }
    }, [isReady]);

    return (
        <div
            role="status"
            aria-label="Loading cinematic experience"
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 1000,
                background: '#0b0b0d',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '28px',
                opacity: hidden ? 0 : 1,
                visibility: hidden ? 'hidden' : 'visible',
                transition: 'opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1), visibility 0.9s',
                pointerEvents: hidden ? 'none' : 'all',
            }}
        >
            {/* Wordmark */}
            <div style={{
                fontFamily: 'var(--font-space-grotesk, "Space Grotesk", sans-serif)',
                fontSize: '11px',
                fontWeight: 400,
                letterSpacing: '0.32em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.45)',
            }}>
                Sony WH‑1000XM6
            </div>

            {/* Progress track */}
            <div style={{
                width: '140px',
                height: '1px',
                background: 'rgba(255,255,255,0.07)',
                position: 'relative',
                overflow: 'hidden',
            }}>
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    width: `${progress}%`,
                    background: 'linear-gradient(90deg, rgba(255,255,255,0.25), rgba(255,255,255,0.6))',
                    transition: 'width 0.12s linear',
                }} />
            </div>

            <div style={{
                fontFamily: 'var(--font-inter, "Inter", sans-serif)',
                fontSize: '9px',
                fontWeight: 300,
                letterSpacing: '0.18em',
                color: 'rgba(255,255,255,0.2)',
            }}>
                {progress < 100 ? `Loading ${progress}%` : 'Ready'}
            </div>
        </div>
    );
}
