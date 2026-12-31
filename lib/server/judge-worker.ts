import { parentPort } from "node:worker_threads";
import { createJudge, type RawImage } from "./judge.ts";

export type Message = { id: number; judge: number } & ({ sample: RawImage } | { version: RawImage } | { close: true });
export type Reply = { id: number; score?: number; error?: string };

const judges = new Map<number, ReturnType<typeof createJudge>>();

parentPort?.on("message", (message: Message) => {
  const reply: Reply = { id: message.id };
  try {
    if ("sample" in message) judges.set(message.judge, createJudge(message.sample));
    else if ("version" in message) reply.score = judges.get(message.judge)!(message.version);
    else judges.delete(message.judge);
  } catch (error) {
    reply.error = String(error);
  }
  parentPort!.postMessage(reply);
});
