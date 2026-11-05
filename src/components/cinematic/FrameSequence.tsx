"use client";

import { useEffect, useRef } from "react";

interface FrameSequenceProps {
  /** Folder path inside /public, e.g. "/cinematic/frames/awakening" */
  folderPath?: string;
  /** Total number of extracted WebP frames in that folder */
  frameCount?: number;
  /** Normalized progress (0.0 to 1.0) within the active scene */
  progress: number;
  /** Opacity blend of the canvas layer */
  opacity?: number;
}

const MAX_CACHE_SIZE = 36;
const frameCache = new Map<string, HTMLImageElement>();
const failedPaths = new Set<string>();

export function FrameSequence({
  folderPath,
  frameCount = 48,
  progress,
  opacity = 1,
}: FrameSequenceProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!folderPath || frameCount <= 0 || opacity <= 0.01) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const clamped = Math.max(0, Math.min(1, progress));
    const frameIndex = Math.max(
      1,
      Math.min(frameCount, Math.round(clamped * (frameCount - 1)) + 1)
    );

    const paddedIndex = String(frameIndex).padStart(4, "0");
    const src = `${folderPath}/frame_${paddedIndex}.webp`;

    const drawImageCover = (img: HTMLImageElement) => {
      const cw = canvas.width;
      const ch = canvas.height;
      const iw = img.naturalWidth || 1280;
      const ih = img.naturalHeight || 720;
      const scale = Math.max(cw / iw, ch / ih);
      const nw = iw * scale;
      const nh = ih * scale;
      const ox = (cw - nw) * 0.5;
      const oy = (ch - nh) * 0.5;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, ox, oy, nw, nh);
    };

    // Draw immediately if cached
    const cached = frameCache.get(src);
    if (cached && cached.complete && cached.naturalWidth > 0) {
      drawImageCover(cached);
    } else if (!failedPaths.has(src)) {
      const img = new Image();
      img.decoding = "async";
      img.src = src;
      img.onload = () => {
        frameCache.set(src, img);
        if (frameCache.size > MAX_CACHE_SIZE) {
          const firstIter = frameCache.keys().next();
          if (!firstIter.done && firstIter.value) {
            frameCache.delete(firstIter.value);
          }
        }
        drawImageCover(img);
      };
      img.onerror = () => {
        failedPaths.add(src);
      };
    }

    // Preload neighbor frames ahead and behind for smooth forward/reverse scrubbing
    for (const offset of [-1, 1, 2]) {
      const neighborIdx = frameIndex + offset;
      if (neighborIdx >= 1 && neighborIdx <= frameCount) {
        const nPadded = String(neighborIdx).padStart(4, "0");
        const nSrc = `${folderPath}/frame_${nPadded}.webp`;
        if (!frameCache.has(nSrc) && !failedPaths.has(nSrc)) {
          const preloadImg = new Image();
          preloadImg.decoding = "async";
          preloadImg.src = nSrc;
          preloadImg.onload = () => {
            frameCache.set(nSrc, preloadImg);
          };
          preloadImg.onerror = () => {
            failedPaths.add(nSrc);
          };
        }
      }
    }
  }, [folderPath, frameCount, progress, opacity]);

  return (
    <canvas
      ref={canvasRef}
      width={1280}
      height={720}
      style={{ opacity }}
      className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-300"
    />
  );
}