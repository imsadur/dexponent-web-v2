// Every outbound URL lives here so a link change is a one-line edit.

// Beta app on beta1.dexponent.com/dtf: the DTF Manager dashboard at /dtf/dashboard (every
// "Launch DTF" / "Start a Fund" / "Become a DTF Manager" CTA) and the strategy explorer at
// /dtf/dashboard/strategies (every "Explore DTFs" / "Launch App" CTA).
const BETA_DTF = "https://beta1.dexponent.com/dtf";
export const APP = {
  explore: `${BETA_DTF}/dashboard/strategies`,
  launch: `${BETA_DTF}/dashboard`,
  strategies: `${BETA_DTF}/dashboard/strategies`,
  // Target of every "Launch DTF" CTA: the DTF Manager dashboard.
  dashboard: `${BETA_DTF}/dashboard`,
};

// Live DTF data for the homepage strategy list: the same public client API gateway and app
// as the integrated LP/FM dashboard (its development branch). Override per deploy with the
// DTF_API_URL / DTF_APP_URL env vars, e.g. to the beta1 gateway.
export const DTF = {
  api: process.env.DTF_API_URL || "https://dev.dexponent.com/client-api",
  app: process.env.DTF_APP_URL || "https://dev.dexponent.com/dtf",
};

export const DOCS = {
  home: "https://docs.dexponent.com",
  gettingStarted: "https://docs.dexponent.com/getting-started",
  betaScope: "https://docs.dexponent.com/beta-scope-and-risks",
  audit: "https://audits.hacken.io/dexponent/",
};

// Site pages are served from this app (dexponent.com is offline). Only the DTF app
// (APP above), docs, audits, blog and socials leave the site.
export const SITE = {
  about: "/about",
  liquidityProviders: "/liquidity-providers",
  press: "/pressrelease",
  beta: "/beta",
  contact: "/contact",
  terms: "/terms",
  privacy: "/privacy",
  risk: "/risk",
  blog: "https://medium.com/@Dexponent",
};

// Community chat. Telegram is the main "join" (where crypto traders and LPs already are: one tap on
// mobile, fast announcements); Discord is the second (structured support for managers and devs).
export const COMMUNITY = {
  telegram: "https://t.me/+5NZOk4DLnWE4ZjY1",
  discord: "https://discord.com/invite/yermEKz6rc",
};

export const SOCIAL = [
  { label: "X", href: "https://x.com/0xDexponent", icon: "/images/social/x.svg" },
  { label: "Discord", href: COMMUNITY.discord, icon: "/images/social/discord.svg" },
  { label: "Telegram", href: COMMUNITY.telegram, icon: "/images/social/telegram.svg" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/dexponent/", icon: "/images/social/linkedin.svg" },
  { label: "Reddit", href: "https://www.reddit.com/r/Dexponent_Official/", icon: "/images/social/reddit.svg" },
];

export const NAV = [
  { label: "What's a DTF", href: "#what" },
  { label: "How it works", href: "#how" },
  { label: "For managers", href: "#tools" },
  { label: "Assets", href: "#assets" },
  { label: "Security", href: "#trust" },
  { label: "Docs", href: DOCS.home },
];
