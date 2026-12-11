'use client';

import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

const COUNT = 28;

// * A fixed hash instead of Math.random keeps render pure, so every render of the burst is the same.
function noise(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

const PIECES = Array.from({ length: COUNT }, (_, index) => {
  // * Upward fan between 200° and 340°, so pieces leave the heading and fall back past it.
  const angle = ((200 + noise(index) * 140) * Math.PI) / 180;
  const distance = 70 + noise(index + 100) * 90;
  const x = Math.cos(angle) * distance;
  const y = Math.sin(angle) * distance;
  return {
    x,
    y,
    fall: 70 + noise(index + 200) * 60,
    rotate: (noise(index + 300) - 0.5) * 720,
    duration: 1.1 + noise(index + 400) * 0.5,
    gold: index % 3 !== 0,
  };
});

export function Confetti() {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return null;

  return (
    <div aria-hidden className="pointer-events-none absolute top-4 left-1/2">
      {PIECES.map((piece, index) => (
        <motion.span
          key={index}
          className={cn(
            'absolute block h-2.5 w-1.5 rounded-[1px]',
            piece.gold ? 'bg-primary' : 'bg-foreground'
          )}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
          animate={{
            x: [0, piece.x, piece.x * 1.15],
            y: [0, piece.y, piece.y + piece.fall],
            rotate: [0, piece.rotate / 2, piece.rotate],
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: piece.duration,
            times: [0, 0.35, 1],
            ease: ['easeOut', 'easeIn'],
          }}
        />
      ))}
    </div>
  );
}
