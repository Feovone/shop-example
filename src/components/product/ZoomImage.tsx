'use client';

import { useState, type MouseEvent } from 'react';
import Image from 'next/image';

const ZOOM = 1.5;
const PANE = 70;
const LENS = PANE / ZOOM;

interface ZoomImageProps {
  src: string;
  alt: string;
}

interface Point {
  x: number;
  y: number;
}

const clamp = (value: number) => Math.min(Math.max(value, LENS / 2), 100 - LENS / 2);

export function ZoomImage({ src, alt }: ZoomImageProps) {
  const [point, setPoint] = useState<Point | null>(null);

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPoint({
      x: clamp(((e.clientX - rect.left) / rect.width) * 100),
      y: clamp(((e.clientY - rect.top) / rect.height) * 100),
    });
  };

  const bgPosition = point
    ? `${((point.x - LENS / 2) / (100 - LENS)) * 100}% ${((point.y - LENS / 2) / (100 - LENS)) * 100}%`
    : '50% 50%';

  return (
    <div
      className="absolute inset-0 md:cursor-crosshair"
      onMouseMove={handleMove}
      onMouseLeave={() => setPoint(null)}
    >
      <Image src={src} alt={alt} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-contain" priority />

      {point && (
        <>
          <div
            className="pointer-events-none absolute hidden md:block border border-gold/60 bg-white/30"
            style={{
              width: `${LENS}%`,
              height: `${LENS}%`,
              left: `${point.x - LENS / 2}%`,
              top: `${point.y - LENS / 2}%`,
            }}
          />
          <div
            className="pointer-events-none absolute top-0 left-[calc(100%+1.5rem)] z-40 hidden md:block border border-border bg-white bg-no-repeat shadow-xl"
            style={{
              backgroundImage: `url("${src}")`,
              width: `${PANE}%`,
              height: `${PANE}%`,
              backgroundSize: `${(100 / LENS) * 100}%`,
              backgroundPosition: bgPosition,
            }}
          />
        </>
      )}
    </div>
  );
}
