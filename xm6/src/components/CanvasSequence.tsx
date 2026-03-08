'use client';

import { useEffect, useRef, useCallback } from 'react';

// ─── Constants ────────────────────────────────────────────────────────────────
const TOTAL_FRAMES = 99;
const FRAME_DIR = '/frames/';
const FRAME_EXT = '.png';
const FRAME_START = 2; // 001.png was blank/removed — real frames start at 002.png
const SCROLL_HEIGHT_VH = 2000; // MUST match page.tsx SCROLL_HEIGHT

function easeInOutCubic(t: number) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
function clamp(v: number, lo: number, hi: number) {
    return Math.max(lo, Math.min(hi, v));
}
function framePath(i: number) {
    // i is 1-based frame index; maps to file starting at FRAME_START
    const fileNum = i + FRAME_START - 1;
    return `${FRAME_DIR}${String(fileNum).padStart(3, '0')}${FRAME_EXT}`;
}

interface CanvasSequenceProps {
    /** Called during preload with 0–100 */
    onLoad?: (pct: number) => void;
    /** Called once all frames are loaded */
    onReady?: () => void;
    /** Lenis-smoothed scroll progress 0..1 — written by parent each RAF tick */
    scrollProgressRef: React.MutableRefObject<number>;
}

export default function CanvasSequence({
    onLoad,
    onReady,
    scrollProgressRef,
}: CanvasSequenceProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
    const framesRef = useRef<(HTMLImageElement | null)[]>(
        new Array(TOTAL_FRAMES).fill(null)
    );
    // currentRef: the floating-point frame index that we lerp toward targetRef
    const currentRef = useRef<number>(0);
    const rafRef = useRef<number>(0);
    const sizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });

    // ─── Draw one frame ────────────────────────────────────────────────────────
    const draw = useCallback((idx: number) => {
        const ctx = ctxRef.current;
        if (!ctx) return;
        const i = clamp(Math.round(idx), 0, TOTAL_FRAMES - 1);
        const img = framesRef.current[i];
        if (!img) return;
        const { w, h } = sizeRef.current;
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        if (!iw || !ih || !w || !h) return;
        const scale = Math.max(w / iw, h / ih);
        const sw = iw * scale;
        const sh = ih * scale;
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, (w - sw) / 2, (h - sh) / 2, sw, sh);
    }, []);

    // ─── Resize canvas to match viewport DPR ──────────────────────────────────
    const resize = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const dpr = window.devicePixelRatio || 1;
        const w = window.innerWidth;
        const h = window.innerHeight;
        sizeRef.current = { w, h };
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
        if (ctx) {
            ctx.scale(dpr, dpr);
            ctxRef.current = ctx;
        }
        draw(currentRef.current);
    }, [draw]);

    // ─── Master RAF loop — reads scrollProgressRef directly, no React state ───
    const renderLoop = useCallback(() => {
        rafRef.current = requestAnimationFrame(renderLoop);

        // Compute target frame from Lenis-smoothed scroll progress
        const rawPct = clamp(scrollProgressRef.current, 0, 1);
        const eased = easeInOutCubic(rawPct);
        const target = eased * (TOTAL_FRAMES - 1);

        // Soft lerp — cinematic glide
        const delta = target - currentRef.current;
        const absDelta = Math.abs(delta);
        if (absDelta < 0.002) return; // idle — skip draw

        const k =
            absDelta > 15 ? 0.12 :   // scrollbar drag / fast seek
                absDelta > 5 ? 0.08 :   // moderate scroll
                    absDelta > 1 ? 0.06 :   // normal wheel
                        0.04;    // micro glide — ultra silky

        currentRef.current += delta * k;
        draw(currentRef.current);
    }, [draw, scrollProgressRef]);

    // ─── Preload all frames ────────────────────────────────────────────────────
    useEffect(() => {
        let loaded = 0;

        // Priority-batch: hero frames first
        const order: number[] = [];
        for (let i = 1; i <= 20; i++) order.push(i);
        for (let i = 21; i <= TOTAL_FRAMES; i++) order.push(i);

        order.forEach((n) => {
            const img = new Image();
            img.decoding = 'async';
            img.onload = () => {
                framesRef.current[n - 1] = img;
                loaded++;
                onLoad?.(Math.round((loaded / TOTAL_FRAMES) * 100));
                if (n === 1) { resize(); draw(0); }
                if (loaded === TOTAL_FRAMES) onReady?.();
            };
            img.onerror = () => {
                loaded++;
                onLoad?.(Math.round((loaded / TOTAL_FRAMES) * 100));
                if (loaded === TOTAL_FRAMES) onReady?.();
            };
            img.src = framePath(n);
        });

        resize();
        rafRef.current = requestAnimationFrame(renderLoop);

        // Debounced resize
        let resizeTimer = 0;
        const onResize = () => {
            clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(resize, 80);
        };
        window.addEventListener('resize', onResize, { passive: true });

        return () => {
            cancelAnimationFrame(rafRef.current);
            window.removeEventListener('resize', onResize);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <canvas
            ref={canvasRef}
            id="film-canvas"
            aria-hidden="true"
        />
    );
}
