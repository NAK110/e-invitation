'use client';

import Image, { type StaticImageData } from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type CoverProps = {
  eventName: string;
  host: string;
  logo: StaticImageData;
  musicSrc?: string;
};

// * opening: the flap lifts and the card rises. landing: the card flies into the hero's place on the page. landed: the hero shows under the card for one commit, so the dialog's exit fade reveals it.
type Phase = 'closed' | 'opening' | 'landing' | 'landed' | 'open';

type Music = 'off' | 'playing' | 'paused';

type Flight = { x: number; y: number; scaleX: number; scaleY: number };

const FLAP_PATH = 'polygon(0 0, 100% 0, 50% 58%)';
const POCKET_PATH = 'polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%)';
const RISE = 0.62;
// * In-out, because the card travels between two resting places. An ease-out finishes its distance early and reads as a stall before the hero appears.
const FLIGHT_EASE: [number, number, number, number] = [0.45, 0, 0.2, 1];
const ENVELOPE_FADE = { duration: 0.4, ease: 'easeOut' } as const;

export function Cover({ eventName, host, logo, musicSrc }: CoverProps) {
  const [phase, setPhase] = useState<Phase>('closed');
  const [flight, setFlight] = useState<Flight | null>(null);
  const [music, setMusic] = useState<Music>('off');
  const reduceMotion = useReducedMotion();
  const sealed = phase === 'closed';
  const landing = phase === 'landing' || phase === 'landed';
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    // * The server renders the dialog with `open` so the cover shows before hydration. Reopening it with showModal() makes the page behind it inert, so keyboard focus can't reach links the cover hides.
    if (dialog && !dialog.matches(':modal')) {
      dialog.close();
      dialog.showModal();
    }
    openButtonRef.current?.focus();
  }, []);

  function open() {
    if (musicSrc) {
      const audio = new Audio(musicSrc);
      audio.addEventListener('ended', () => setMusic('off'));
      audioRef.current = audio;
      // ? Browsers allow playback here because it runs inside the tap handler. A rejected play() only means silence.
      void audio
        .play()
        .then(() => setMusic('playing'))
        .catch(() => {});
    }
    if (reduceMotion) land();
    else setPhase('opening');
  }

  function startLanding() {
    const card = cardRef.current;
    const hero = document.querySelector<HTMLElement>('[data-hero]');
    if (!card || !hero) {
      land();
      return;
    }
    const from = card.getBoundingClientRect();
    const to = hero.getBoundingClientRect();
    // * Motion translates before it scales, around the card's centre, so moving the centre onto the hero's centre is enough. offsetHeight ignores transforms, so it gives the risen offset in pixels.
    setFlight({
      x: to.left + to.width / 2 - (from.left + from.width / 2),
      y:
        -RISE * card.offsetHeight +
        (to.top + to.height / 2) -
        (from.top + from.height / 2),
      scaleX: to.width / from.width,
      scaleY: to.height / from.height,
    });
    setPhase('landing');
  }

  function land() {
    // * Commit 'landed' first, so the hero is visible before the dialog starts its exit. AnimatePresence exits with the props of the last render.
    flushSync(() => setPhase('landed'));
    setPhase('open');
  }

  const cardTarget =
    landing && flight
      ? flight
      : phase === 'opening'
        ? { y: `${-RISE * 100}%` }
        : { y: 0 };

  function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    if (music === 'playing') {
      audio.pause();
      setMusic('paused');
    } else {
      void audio.play().then(() => setMusic('playing'));
    }
  }

  return (
    <>
      <AnimatePresence>
        {phase !== 'open' && (
          <motion.dialog
            ref={dialogRef}
            open
            data-cover={phase === 'landed' ? 'landed' : 'sealed'}
            aria-label={`Invitation from ${host}`}
            onCancel={event => {
              // * Escape opens the invitation instead of hiding the cover before its animation runs.
              event.preventDefault();
              if (phase === 'closed') open();
            }}
            className="fixed inset-0 z-50 flex size-full max-h-none max-w-none flex-col items-center justify-center-safe gap-16 overflow-x-hidden overflow-y-auto bg-transparent px-6 py-10 text-foreground backdrop:bg-transparent"
            initial={false}
            exit={{
              opacity: 0,
              transition: {
                duration: reduceMotion ? 0.2 : 0.3,
                ease: 'easeOut',
              },
            }}
          >
            {/* * The backdrop is its own layer so it can fade while the card, also inside the dialog, stays opaque on its way to the hero. */}
            <motion.div
              aria-hidden
              className="fixed inset-0 -z-10 bg-background"
              initial={false}
              animate={{ opacity: landing ? 0 : 1 }}
              transition={ENVELOPE_FADE}
            />

            {/* * The open flap and the rising card both reach into this space, so the greeting fades out before they arrive. */}
            <motion.div
              className="text-center"
              animate={{ opacity: sealed ? 1 : 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <p className="text-muted-foreground">You are invited by {host}</p>
            </motion.div>

            <div
              className="relative aspect-[3/2] w-[min(84vw,22rem)] shrink-0"
              style={{ perspective: 900 }}
            >
              <motion.div
                className="absolute inset-0 rounded-md bg-card"
                initial={false}
                animate={{ opacity: landing ? 0 : 1 }}
                transition={ENVELOPE_FADE}
              />

              {/* ! The card and pocket need explicit z-index. With z-index auto they share the flap's layer once it drops to 0, and the flap, later in the DOM, would paint over the card. */}
              <motion.div
                ref={cardRef}
                className={cn(
                  'absolute inset-x-[6%] top-[8%] bottom-[6%] flex flex-col items-center justify-start rounded-sm bg-foreground px-4 pt-[9%] text-background shadow-lg',
                  landing ? 'z-4' : 'z-1'
                )}
                animate={cardTarget}
                transition={
                  landing
                    ? { duration: 0.55, ease: FLIGHT_EASE }
                    : { delay: 0.75, duration: 0.9, ease: [0.22, 1, 0.36, 1] }
                }
                onAnimationComplete={() => {
                  if (phase === 'opening') startLanding();
                  else if (phase === 'landing') land();
                }}
              >
                {/* * The card stretches to the hero's shape in flight, so its own text fades first instead of distorting. */}
                <motion.div
                  className="flex flex-col items-center gap-3"
                  animate={{ opacity: landing ? 0 : 1 }}
                  transition={{ duration: 0.15 }}
                >
                  <Image src={logo} alt="" className="size-8" />
                  <p className="text-center font-display text-lg leading-tight text-balance">
                    {eventName}
                  </p>
                </motion.div>
              </motion.div>

              <motion.div
                className="absolute inset-0 z-2 rounded-md border border-primary/40 bg-card"
                style={{ clipPath: POCKET_PATH }}
                initial={false}
                animate={{ opacity: landing ? 0 : 1 }}
                transition={ENVELOPE_FADE}
              />

              <motion.div
                className="absolute inset-x-0 top-0 h-full origin-top rounded-t-md bg-[color-mix(in_oklab,var(--card),white_6%)]"
                style={{ clipPath: FLAP_PATH, backfaceVisibility: 'visible' }}
                animate={
                  sealed
                    ? { rotateX: 0, zIndex: 3, opacity: 1 }
                    : { rotateX: 180, zIndex: 0, opacity: landing ? 0 : 1 }
                }
                transition={{
                  delay: 0.2,
                  duration: 0.6,
                  ease: 'easeInOut',
                  zIndex: { delay: 0.5, duration: 0 },
                  opacity: ENVELOPE_FADE,
                }}
              />

              <motion.button
                type="button"
                onClick={open}
                disabled={!sealed}
                tabIndex={-1}
                aria-hidden
                className="absolute top-[58%] left-1/2 z-10 grid size-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-primary shadow-[0_0_0_4px_color-mix(in_oklab,var(--primary),black_25%)]"
                animate={
                  sealed ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }
                }
                transition={{ duration: 0.25 }}
              >
                <Image src={logo} alt="" className="size-9 brightness-0" />
              </motion.button>
            </div>

            <Button
              ref={openButtonRef}
              type="button"
              size="lg"
              onClick={open}
              disabled={!sealed}
              className="shrink-0 disabled:opacity-0"
            >
              Open invitation
            </Button>
          </motion.dialog>
        )}
      </AnimatePresence>

      {music !== 'off' && (
        // * Top-right, because the toasts stack in the bottom-right corner.
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          onClick={toggleMusic}
          aria-label={music === 'playing' ? 'Pause music' : 'Play music'}
          className="fixed top-4 right-4 z-61"
        >
          {music === 'playing' ? (
            <Volume2 aria-hidden />
          ) : (
            <VolumeX aria-hidden />
          )}
        </Button>
      )}
    </>
  );
}
