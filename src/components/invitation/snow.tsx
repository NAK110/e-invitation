'use client';

import dynamic from 'next/dynamic';
import { useSyncExternalStore } from 'react';
import { useReducedMotion } from 'motion/react';
import { Button } from '@/components/ui/button';

// * Code-split and client-only: the canvas needs window, and the page should not wait for it.
const Snowfall = dynamic(() => import('react-snowfall'), { ssr: false });

const STORAGE_KEY = 'snow-stopped';
const CHANGE_EVENT = 'snow-stopped-change';

// * Same external-store pattern as the saved response: the server snapshot (snow on) matches the first client render.
function subscribeToStopped(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function useSnowStopped(): boolean {
  return useSyncExternalStore(
    subscribeToStopped,
    () => localStorage.getItem(STORAGE_KEY) === 'true',
    () => false
  );
}

function setSnowStopped(stopped: boolean) {
  localStorage.setItem(STORAGE_KEY, String(stopped));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function Snow() {
  const reduceMotion = useReducedMotion();
  const stopped = useSnowStopped();
  if (reduceMotion || stopped) return null;

  return (
    <Snowfall
      snowflakeCount={45}
      radius={[0.6, 2.2]}
      speed={[0.3, 1.2]}
      wind={[-0.3, 0.6]}
      color="rgb(245 241 232 / 0.55)"
      style={{ position: 'fixed', inset: 0, zIndex: 60, pointerEvents: 'none' }}
    />
  );
}

export function SnowToggle() {
  const reduceMotion = useReducedMotion();
  const stopped = useSnowStopped();
  if (reduceMotion) return null;

  return (
    <Button
      type="button"
      variant="link"
      onClick={() => setSnowStopped(!stopped)}
    >
      {stopped ? 'Start the snow' : 'Stop the snow'}
    </Button>
  );
}
