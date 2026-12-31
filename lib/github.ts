export const REPO_URL = "https://github.com/avinashh10x/tingy";

interface RepoStats {
  stars: number;
  forks: number;
  /** GitHub counts open pull requests here too. */
  openIssues: number;
}

/** Live numbers, refreshed every 5 minutes. Returns null when GitHub can't be reached, so pages can leave them out. */
export async function getRepoStats(): Promise<RepoStats | null> {
  try {
    const res = await fetch("https://api.github.com/repos/avinashh10x/tingy", {
      headers: {
        Accept: "application/vnd.github+json",
        // Optional. Without it GitHub allows 60 requests an hour per server address.
        ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
      },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const repo = await res.json();
    if (typeof repo.stargazers_count !== "number") return null;
    return { stars: repo.stargazers_count, forks: repo.forks_count, openIssues: repo.open_issues_count };
  } catch {
    return null;
  }
}

export const formatCount = (n: number) =>
  new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
