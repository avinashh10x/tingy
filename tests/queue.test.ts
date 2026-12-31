import assert from "node:assert/strict";
import { test } from "node:test";
import { BusyError, runQueue } from "../lib/work-queue.ts";

const tick = (ms = 2) => new Promise((r) => setTimeout(r, ms));
const never = () => assert.fail("gave up");

test("the queue speeds up while all goes well, up to its limit", async () => {
  let now = 0;
  const seen: number[] = [];
  await runQueue(
    Array.from({ length: 60 }, (_, i) => i),
    async () => {
      seen.push(++now);
      await tick();
      now--;
    },
    { signal: new AbortController().signal, onGiveUp: never },
  );
  assert.equal(seen.length, 60);
  assert.equal(seen[0], 1);
  assert.equal(Math.max(...seen), 6);
});

test("a busy server pauses the queue, and every job still finishes once", async () => {
  const done = new Map<number, number>();
  const pauses: (number | null)[] = [];
  let calls = 0;
  await runQueue(
    Array.from({ length: 20 }, (_, i) => i),
    async (job) => {
      if (++calls === 6 || calls === 7) throw new BusyError("busy", 20);
      await tick();
      done.set(job, (done.get(job) ?? 0) + 1);
    },
    { signal: new AbortController().signal, onGiveUp: never, onPause: (p) => pauses.push(p) },
  );
  assert.equal(done.size, 20);
  assert.ok([...done.values()].every((n) => n === 1));
  assert.equal(pauses.at(-1), null);
});

test("the queue gives up on a job that never works, and finishes the rest", async () => {
  const given: number[] = [];
  let done = 0;
  await runQueue(
    [1, 2, 3, 4],
    async (job) => {
      if (job === 2) throw new BusyError("busy", 1);
      done++;
    },
    { signal: new AbortController().signal, attempts: 3, onGiveUp: (job) => given.push(job) },
  );
  assert.deepEqual([given, done], [[2], 3]);
});

test("stopping the queue ends it, even during a wait", async () => {
  const stop = new AbortController();
  let calls = 0;
  const run = runQueue(
    [1, 2, 3, 4, 5],
    async () => {
      calls++;
      throw new BusyError("busy", 60_000);
    },
    { signal: stop.signal, onGiveUp: never },
  );
  await tick(10);
  stop.abort();
  await run;
  assert.equal(calls, 2);
});
