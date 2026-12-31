import { availableParallelism } from "node:os";
import { Worker } from "node:worker_threads";
import { createJudge, type RawImage } from "./judge.ts";
import type { Message, Reply } from "./judge-worker.ts";

/**
 * Scoring is pure arithmetic and would keep the server from answering anyone else,
 * so it runs on threads of its own.
 */
const MAX_WORKERS = Math.max(1, Math.min(6, availableParallelism() - 1));

interface Thread {
  worker: Worker;
  /** Pictures being judged here. */
  open: number;
  pending: Map<number, { resolve: (score: number) => void; reject: (error: Error) => void }>;
}

const threads: Thread[] = [];
let nextId = 1;

function startThread(): Thread {
  const worker = new Worker(new URL("./judge-worker.ts", import.meta.url));
  const thread: Thread = { worker, open: 0, pending: new Map() };
  const fail = (error: Error) => {
    if (threads.includes(thread)) threads.splice(threads.indexOf(thread), 1);
    thread.pending.forEach(({ reject }) => reject(error));
    thread.pending.clear();
  };
  worker.on("message", ({ id, score, error }: Reply) => {
    const job = thread.pending.get(id);
    thread.pending.delete(id);
    if (thread.pending.size === 0) worker.unref();
    if (error) job?.reject(new Error(error));
    else job?.resolve(score ?? 0);
  });
  worker.on("error", fail);
  worker.on("exit", () => fail(new Error("The scoring thread stopped.")));
  worker.unref();
  threads.push(thread);
  return thread;
}

function pickThread() {
  const calmest = threads.reduce<Thread | undefined>((a, b) => (a && a.open <= b.open ? a : b), undefined);
  return calmest && (calmest.open === 0 || threads.length >= MAX_WORKERS) ? calmest : startThread();
}

function send(thread: Thread, message: Record<string, unknown> & { judge: number }) {
  return new Promise<number>((resolve, reject) => {
    const id = nextId++;
    thread.pending.set(id, { resolve, reject });
    thread.worker.ref();
    thread.worker.postMessage({ ...message, id } as unknown as Message);
  });
}

export interface Judge {
  score: (version: RawImage) => Promise<number>;
  close: () => void;
}

/** Compares versions with this sample. Close it when done. */
export function openJudge(sample: RawImage): Judge {
  const judge = nextId++;
  let thread: Thread | undefined;
  let ready: Promise<unknown> | undefined;
  let local: ReturnType<typeof createJudge> | undefined;

  const judgeHere = (error: unknown) => {
    if (!local) console.error("Scoring on the main thread instead", error);
    local ??= createJudge(sample);
    return local;
  };

  try {
    thread = pickThread();
    thread.open++;
    ready = send(thread, { judge, sample });
    ready.catch(() => {});
  } catch (error) {
    judgeHere(error);
  }

  return {
    async score(version) {
      if (local || !thread) return judgeHere(null)(version);
      try {
        await ready;
        return await send(thread, { judge, version });
      } catch (error) {
        return judgeHere(error)(version);
      }
    },
    close() {
      if (!thread) return;
      thread.open--;
      if (threads.includes(thread)) send(thread, { judge, close: true }).catch(() => {});
    },
  };
}
