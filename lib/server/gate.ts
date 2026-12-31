import { RequestError } from "./parse-options.ts";

/**
 * Lets work start while the total cost stays under a limit. One job may always run, however large.
 * Without this, many large pictures at once could use up a server's memory. Anyone who would wait
 * too long is told to come back in a few seconds, and the queue in the browser does that by itself.
 */
export function createGate(limit: number, maxWaitMs = 8000) {
  let used = 0;
  const waiting: { cost: number; start: () => void }[] = [];

  const admit = () => {
    while (waiting.length > 0 && (used === 0 || used + waiting[0].cost <= limit)) {
      const next = waiting.shift()!;
      used += next.cost;
      next.start();
    }
  };

  return async <T>(cost: number, work: () => Promise<T>): Promise<T> => {
    await new Promise<void>((resolve, reject) => {
      const entry = {
        cost,
        start: () => {
          clearTimeout(timer);
          resolve();
        },
      };
      const timer = setTimeout(() => {
        waiting.splice(waiting.indexOf(entry), 1);
        // Different waits, so everyone doesn't come back at the same moment.
        reject(new RequestError("We're very busy right now. Please try again.", 503, 3 + Math.floor(Math.random() * 6)));
        admit();
      }, maxWaitMs);
      waiting.push(entry);
      admit();
    });
    try {
      return await work();
    } finally {
      used -= cost;
      admit();
    }
  };
}
