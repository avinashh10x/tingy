/** The server is busy or out of reach. The job is fine and should be tried again. */
export class BusyError extends Error {
  /** How long the server asked us to wait, if it said. */
  waitMs?: number;
  constructor(message: string, waitMs?: number) {
    super(message);
    this.waitMs = waitMs;
  }
}

interface QueueOptions<T> {
  signal: AbortSignal;
  /** Jobs running side by side: where to begin, and the most to reach. */
  start?: number;
  max?: number;
  attempts?: number;
  /** Called with a time when everything waits, and with null when it moves again. */
  onPause?: (until: number | null) => void;
  onGiveUp: (job: T, error: BusyError) => void;
}

/**
 * Works through a list at the best speed the server can take. Each full round that goes well adds one more
 * job at a time. A busy server halves that, and everything waits before trying again.
 */
export function runQueue<T>(
  jobs: T[],
  work: (job: T) => Promise<void>,
  { signal, start = 2, max = 6, attempts = 10, onPause, onGiveUp }: QueueOptions<T>,
): Promise<void> {
  const waiting = jobs.map((job) => ({ job, tries: 0 }));
  let lanes = Math.min(start, max);
  let active = 0;
  let good = 0;
  let pausedUntil = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  return new Promise((resolve) => {
    const fill = () => {
      if (signal.aborted) waiting.length = 0;
      while (!pausedUntil && active < lanes && waiting.length > 0) void run(waiting.shift()!);
      if (active === 0 && waiting.length === 0) {
        clearTimeout(timer);
        signal.removeEventListener("abort", fill);
        resolve();
      }
    };

    const pause = (ms: number) => {
      const until = Date.now() + ms;
      if (until <= pausedUntil) return;
      // Several jobs can fail together. Slow down once for all of them.
      if (!pausedUntil) lanes = Math.max(1, Math.floor(lanes / 2));
      good = 0;
      pausedUntil = until;
      onPause?.(until);
      clearTimeout(timer);
      timer = setTimeout(() => {
        pausedUntil = 0;
        onPause?.(null);
        fill();
      }, ms);
    };

    const run = async (entry: { job: T; tries: number }) => {
      active++;
      try {
        await work(entry.job);
        if (++good >= lanes) {
          lanes = Math.min(max, lanes + 1);
          good = 0;
        }
      } catch (error) {
        const busy = error instanceof BusyError ? error : new BusyError(String(error));
        if (!signal.aborted) {
          if (++entry.tries >= attempts) onGiveUp(entry.job, busy);
          else {
            waiting.unshift(entry);
            pause(busy.waitMs ?? 1000 * 2 ** (entry.tries - 1));
          }
        }
      }
      active--;
      fill();
    };

    signal.addEventListener("abort", fill);
    fill();
  });
}
