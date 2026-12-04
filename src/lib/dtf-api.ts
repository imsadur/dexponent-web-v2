import { DTF } from "./links";

// Server only (imported by StrategySection). Live DTFs for the homepage strategy list, read
// from the public client API
// (the same endpoints the integrated LP/FM dashboard's Strategies page uses) and cached for
// REVALIDATE seconds. Only the fields the section renders leave the server: the public vault
// payload also carries manager emails and company details, which the page must not embed.

const REVALIDATE = 300;
const TIMEOUT_MS = 10_000;
const LIVE_STATUSES = new Set(["deployed", "succeeded"]);
const DAY_MS = 24 * 60 * 60 * 1000;
const YEAR_MS = 365 * DAY_MS;

export type DtfType = "Index" | "Spot" | "Perpetual";

export interface LiveStrategy {
  id: string;
  ticker: string;
  name: string;
  type: DtfType;
  leverage: number | null;
  manager: string;
  imageUrl: string | null;
  tvlUsd: number;
  apy: number | null; // PPS-derived, as on the dashboard; null when there is not enough history
  change: number | null; // return over the chart window, in %
  spark: number[]; // price per share over the chart window
  sparkDays: number; // length of the chart window in days (up to 30)
  href: string;
}

export interface LiveStats {
  totalTvlUsd: number | null;
  totalVolumeUsd: number | null;
}

export interface LiveStrategies {
  stats: LiveStats;
  strategies: LiveStrategy[];
}

interface ApiVault {
  uuid: string;
  symbol?: string;
  name?: string;
  vaultName?: string;
  vaultType?: string;
  status?: string;
  visibility?: string;
  tvlUsd?: string | number;
  apy?: string | number;
  shareTokenImageUrl?: string;
  fundManagerDetails?: { user?: { firstName?: string } }[];
}

interface PpsPoint {
  t: number;
  pps: number;
}

const num = (v: unknown): number | null => {
  const n = v === null || v === undefined || v === "" ? NaN : Number(v);
  return Number.isFinite(n) ? n : null;
};

async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${DTF.api}${path}`, {
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function ppsHistory(uuid: string, from: number, to: number): Promise<PpsPoint[] | null> {
  const params = new URLSearchParams({
    from: new Date(from).toISOString(),
    to: new Date(to).toISOString(),
    limit: "2000",
  });
  const res = await get<{ data?: { points?: { hour: string; pricePerShare: string | number }[] } }>(
    `/protocol/v1/vaults/${encodeURIComponent(uuid)}/pps-history?${params}`
  );
  if (!res) return null;
  return (res.data?.points ?? [])
    .map((p) => ({ t: Date.parse(p.hour), pps: Number(p.pricePerShare) }))
    .filter((p) => Number.isFinite(p.t) && p.pps > 0);
}

// ---------------------------------------------------------------------------
// APY and recent performance from price per share. Same rules as the dashboard
// (integrated-lp-fm-dashboard src/lib/apy.ts) so both show the same numbers.
// ---------------------------------------------------------------------------
const PPS_LAUNCH_JUMP = 1.5; // a >50% step between snapshots is the launch settling, not yield
const APY_CAP = 100;
const MIN_APY_HISTORY_MS = 7 * DAY_MS;
const SPARK_POINTS = 24;
const capApy = (apy: number) => Math.max(-APY_CAP, Math.min(APY_CAP, apy));

function afterLaunchJump(points: PpsPoint[]) {
  let start = 0;
  for (let i = 1; i < points.length; i++) {
    const ratio = points[i].pps / points[i - 1].pps;
    if (ratio > PPS_LAUNCH_JUMP || ratio < 1 / PPS_LAUNCH_JUMP) start = i;
  }
  return start;
}

function apyFromPps(history: PpsPoint[], yearAgo: PpsPoint[]): number | null {
  const latest = history[history.length - 1];
  const base = yearAgo[0] ?? history[afterLaunchJump(history)];
  if (!latest || !base) return null;
  const elapsed = latest.t - base.t;
  if (elapsed <= 0) return null;
  const growth = latest.pps / base.pps;
  const apy = elapsed >= MIN_APY_HISTORY_MS ? (Math.pow(growth, YEAR_MS / elapsed) - 1) * 100 : (growth - 1) * 100;
  return Number.isNaN(apy) ? null : capApy(apy);
}

function recentPerformance(history: PpsPoint[], windowMs = 30 * DAY_MS) {
  const latest = history[history.length - 1];
  if (!latest) return null;
  const recent = history.slice(afterLaunchJump(history)).filter((p) => p.t >= latest.t - windowMs);
  if (recent.length < 2) return null;
  const step = Math.max(1, Math.floor(recent.length / SPARK_POINTS));
  return {
    change: (latest.pps / recent[0].pps - 1) * 100,
    spark: recent.filter((_, i) => i % step === 0 || i === recent.length - 1).map((p) => p.pps),
    days: Math.max(1, Math.round((latest.t - recent[0].t) / DAY_MS)),
  };
}

// ---------------------------------------------------------------------------

const TYPES: Record<string, DtfType> = { index: "Index", spot: "Spot", perp: "Perpetual" };

// "BTC5XShort", "TAO 5x Long" → 5
const leverageOf = (...names: (string | undefined)[]) => {
  for (const name of names) {
    const m = name?.match(/(\d+(?:\.\d+)?)\s*x/i);
    if (m) return Number(m[1]);
  }
  return null;
};

async function toStrategy(v: ApiVault): Promise<LiveStrategy> {
  const now = Date.now();
  const [history, yearAgo] = await Promise.all([
    ppsHistory(v.uuid, now - YEAR_MS, now),
    ppsHistory(v.uuid, now - YEAR_MS, now - YEAR_MS + 7 * DAY_MS),
  ]);
  const perf = history ? recentPerformance(history) : null;
  // PPS-derived APY first, then the metrics field (capped), as the dashboard does.
  const apy = history ? apyFromPps(history, yearAgo ?? []) : null;
  const fallback = num(v.apy);
  const symbol = v.symbol || v.name || "DTF";

  return {
    id: v.uuid,
    ticker: `$${symbol}`,
    name: v.vaultName || v.name || symbol,
    type: TYPES[String(v.vaultType).toLowerCase()] ?? "Spot",
    leverage: leverageOf(v.symbol, v.vaultName, v.name),
    manager: v.fundManagerDetails?.[0]?.user?.firstName?.trim() || "Dexponent",
    imageUrl: v.shareTokenImageUrl || null,
    tvlUsd: num(v.tvlUsd) ?? 0,
    apy: apy ?? (fallback === null ? null : capApy(fallback)),
    change: perf?.change ?? null,
    spark: perf?.spark ?? [],
    sparkDays: perf?.days ?? 30,
    href: `${DTF.app}/dashboard/strategies/${encodeURIComponent(v.uuid)}`,
  };
}

// The top `count` public, live DTFs by TVL (the dashboard's "Trending" order), plus protocol totals.
export async function getLiveStrategies(count = 5): Promise<LiveStrategies> {
  const [stats, vaults] = await Promise.all([
    get<{ data?: { totalTvlUsd?: string; totalVolumeUsd?: string } }>("/protocol/v1/protocol/stats"),
    get<{ vaults?: ApiVault[] }>("/protocol/v1/creator-vaults?page=1&pageSize=100"),
  ]);

  const top = (vaults?.vaults ?? [])
    .filter((v) => v.uuid && LIVE_STATUSES.has(String(v.status)) && (v.visibility ?? "public") === "public")
    .sort((a, b) => (num(b.tvlUsd) ?? 0) - (num(a.tvlUsd) ?? 0))
    .slice(0, count);

  return {
    stats: { totalTvlUsd: num(stats?.data?.totalTvlUsd), totalVolumeUsd: num(stats?.data?.totalVolumeUsd) },
    strategies: await Promise.all(top.map(toStrategy)),
  };
}
