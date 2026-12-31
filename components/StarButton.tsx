import { Star } from "lucide-react";
import { formatCount, getRepoStats, REPO_URL } from "@/lib/github";

export async function StarButton() {
  const stats = await getRepoStats();
  return (
    <a
      href={REPO_URL}
      className="group mx-1 flex h-9 items-center gap-2 rounded-control bg-surface px-3 font-medium transition active:scale-[0.97] max-sm:hidden"
    >
      <Star
        aria-hidden="true"
        className="size-4 text-data transition duration-300 ease-(--ease-out) group-hover:rotate-72 group-hover:scale-110 group-hover:fill-data"
      />
      Star
      <span className="sr-only"> Tingy on GitHub</span>
      {stats && <span className="text-muted tabular-nums">{formatCount(stats.stars)}</span>}
    </a>
  );
}
