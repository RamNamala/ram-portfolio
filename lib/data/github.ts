import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { repoStatsSchema, type RepoStats } from "@/lib/schemas";

/**
 * Stars, primary language and last push for a public GitHub repo.
 * Cached for a day ('days' profile). Any failure returns null so the card
 * simply hides the badge (PROMPT.md §3: fail gracefully).
 */
export function parseGitHubRepo(url: string): { owner: string; repo: string } | null {
  try {
    const u = new URL(url);
    if (u.hostname !== "github.com") return null;
    const [owner, repo] = u.pathname.replace(/^\/|\/$/g, "").split("/");
    if (!owner || !repo) return null;
    return { owner, repo: repo.replace(/\.git$/, "") };
  } catch {
    return null;
  }
}

export async function getRepoStats(repoUrl: string | null): Promise<RepoStats | null> {
  "use cache";
  cacheLife("days");
  cacheTag("github");

  if (!repoUrl) return null;
  const parsed = parseGitHubRepo(repoUrl);
  if (!parsed) return null;

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "portfolio-site",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const res = await fetch(`https://api.github.com/repos/${parsed.owner}/${parsed.repo}`, {
      headers,
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.warn(`[github] ${parsed.owner}/${parsed.repo}: HTTP ${res.status}`);
      return null;
    }
    const json = (await res.json()) as Record<string, unknown>;
    const stats = repoStatsSchema.safeParse({
      stars: json.stargazers_count,
      language: json.language ?? null,
      pushed_at: json.pushed_at ?? null,
    });
    return stats.success ? stats.data : null;
  } catch (err) {
    console.warn(
      `[github] ${parsed.owner}/${parsed.repo}:`,
      err instanceof Error ? err.message : err,
    );
    return null;
  }
}
