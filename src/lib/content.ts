// ============================================================================
// DEXPONENT LANDING PAGE CONTENT & CONFIGURATION
// ============================================================================
// All copy, stats, strategy data, and configuration live here.
// Edit everything here; no need to modify components.
// Easy to swap for live API data when ready.

import * as LINKS from "./links";

// ============================================================================
// SITE META
// ============================================================================
export const SITE = {
  name: "Dexponent",
  tagline: "Launch and invest in onchain funds",
  description: "Index, Spot and Perpetual DTFs, live in beta on Base.",
  url: "https://dexponent.com",
  twitter: "@0xDexponent",
  brandEmail: "hello@dexponent.com",
};

// ============================================================================
// HERO SECTION
// ============================================================================
export const HERO = {
  // Figma hero (node 7:6)
  badge: "DTF beta live on Base",
  titleLines: ["Where Strategy", "meets Capital."],
  subtitle: "Turn your trading skills into an income opportunity.",
  blurb:
    "Already trading crypto? Turn your strategy into a Decentralised Token Fund (DTF), gain subscribers and explore a new way to earn.",
  proof: ["Verifiable onchain", "Non-custodial", "USDC in and out"],
  // Managers are the hero's audience now: Become DTF Manager is the primary (green) action.
  primary: { text: "Become DTF Manager", href: LINKS.APP.dashboard },
  secondary: { text: "Explore DTFs", href: LINKS.APP.explore },
  tagline: "Decentralized token funds for everyone",
  subheadline: "Launch and invest in Index, Spot and Perpetual strategies on Base.",
  cta1: { text: "Launch App", href: LINKS.APP.explore },
  cta2: { text: "Become a DTF Manager", href: LINKS.APP.dashboard },
  stats: {
    daysInBeta: 180,
    activeDTFs: 24, // placeholder; set to 0 and hide if not ready
    strategyTypes: 3,
    dtfManagers: 8,
    maxLeverage: 10,
    tvl: 2840000, // in USDC; set to 0 and hide if not yet meaningful
    avgApy: 24.5,
    showIfAbove: {
      tvl: 1000000, // only show TVL if > 1M
      avgApy: 1, // always show APY if > 1%
    },
  },
};

// ============================================================================
// WHY TRADE ONLY FOR YOURSELF (right after the hero's token strip)
// ============================================================================
export const TRADE_FOR_OTHERS = {
  heading: "Why trade only for yourself?",
  body: [
    "Thousands of traders research markets, spot opportunities and build strategies, yet most only trade with their own capital.",
    "With Dexponent, turn your strategy into a Decentralised Token Fund (DTF), let others subscribe to it and unlock a new way to earn from your trading skills.",
  ],
  cta: { text: "Learn more", href: LINKS.DOCS.home },
  pillars: [
    { icon: "trade", title: "Trade", body: "Do what you already do. Develop and execute your strategies." },
    { icon: "grow", title: "Grow", body: "Let others discover and subscribe to your strategy." },
    { icon: "earn", title: "Earn", body: "Unlock another way to monetise your trading skills." },
  ],
} as const;

// ============================================================================
// BUILT FOR PEOPLE LIKE YOU (homepage, after "Why trade only for yourself?")
// ============================================================================
export const PERSONAS = {
  heading: "Built for people like you",
  body: [
    "You don't need a finance degree or a professional background to run a fund. If you have an investment strategy, Dexponent gives you a way to share it with others.",
  ],
  tagline: "Start with what you know. Build from there.",
  cta: { text: "Start a Fund", href: LINKS.APP.dashboard },
  items: [
    { icon: "chart", title: "The Everyday Trader", body: "You already spend hours looking at charts and finding trading opportunities. Why limit your strategy to your own portfolio?" },
    { icon: "network", title: "The DeFi Explorer", body: "You've explored protocols, liquidity pools and yield strategies. Turn that knowledge into something others can participate in." },
    { icon: "grow", title: "The Crypto Creator", body: "Already sharing market insights and trading ideas with your community? Give your audience a way to participate in your strategy." },
    { icon: "code", title: "The Strategy Builder", body: "Whether you're experimenting with algorithms or building systematic trading strategies, take your ideas beyond your own portfolio." },
    { icon: "pie", title: "The Long-Term Investor", body: "Have a strong conviction about certain assets or sectors? Build a fund around your investment thesis." },
    { icon: "bulb", title: "The Aspiring Fund Manager", body: "Always wanted to run your own fund but didn't know where to begin? Start building your track record." },
  ],
} as const;

// ============================================================================
// LIQUIDITY PROVIDERS PAGE (/liquidity-providers)
// ============================================================================
export const LP_PAGE = {
  hero: {
    eyebrow: "Liquidity Providers",
    titleLines: ["Invest in Strategies,", "Not just Tokens."],
    lead: "Discover strategies created by everyday traders, subscribe to the ones that suit you, and explore new ways to earn with your crypto.",
    cta: { text: "Explore DTFs", href: LINKS.APP.explore },
  },
  capital: {
    heading: "Put your Capital to work",
    subheading: "Not everyone has the time to trade.",
    body: [
      "You don't have to develop your own trading strategies to explore new earning opportunities in crypto.",
      "With Dexponent, discover Decentralised Token Funds (DTFs) created by other traders, explore different investment approaches and subscribe to strategies that align with your goals and risk appetite.",
      "Whether you are looking for ways to potentially earn extra income or diversify your existing crypto investments, Dexponent opens up more possibilities for your capital.",
    ],
  },
  subscribe: {
    eyebrow: "Markets Move. Strategies Adapt.",
    heading: "What happens when you subscribe?",
    body: [
      "Crypto markets never stand still. When you subscribe to a DTF, the manager actively manages your capital, identifying opportunities and adjusting positions as markets evolve. Your investment reflects the performance of the fund's strategy, through both market ups and downs.",
    ],
    tagline: "You choose the strategy. The manager navigates the market.",
  },
  steps: { eyebrow: "How it works", heading: "Their strategy. Your opportunity." },
  banner: {
    heading: "Their strategy. Your capital.",
    body: "Explore DTFs from independent traders and deposit into the ones that fit your goals.",
    primary: { text: "Explore DTFs", href: LINKS.APP.explore },
    secondary: { text: "Read the docs", href: LINKS.DOCS.home },
  },
} as const;

// ============================================================================
// ECOSYSTEM (homepage, above the closing banner)
// ============================================================================
export const ECOSYSTEM = {
  eyebrow: "The Dexponent Ecosystem",
  heading: "Two Ways to Make More of Your Crypto.",
  sides: [
    {
      eyebrow: "DTF Managers",
      title: "Earn From Your Skills.",
      body: "Turn your trading strategy into a fund and let others subscribe to it.",
      cta: { text: "Start a Fund", href: LINKS.APP.dashboard },
    },
    {
      eyebrow: "Liquidity Providers",
      title: "Earn Through Strategies.",
      body: "Subscribe to strategies created by other traders and participate in their performance.",
      cta: { text: "Explore Funds", href: LINKS.APP.explore },
    },
  ],
  disclaimer: "Earning opportunities are subject to strategy performance and risk.",
} as const;

// ============================================================================
// STRATEGY TYPES (INDEX / SPOT / PERPETUAL)
// ============================================================================
export const STRATEGY_TYPES = [
  {
    id: "index",
    name: "Index DTFs",
    tagline: "Diversified baskets, automatically rebalanced",
    description:
      "Curated baskets of tokens held at target weights and rebalanced when they drift. Perfect for passive diversified exposure with professional asset allocation.",
    icon: "stack", // icon key
    color: "from-violet-500 to-purple-600",
    benefits: [
      "Set target weights per asset",
      "Automatic drift alerts",
      "Transparent rebalance history",
    ],
    example: "BTC/ETH/SOL diversified basket",
    count: 6, // number of live Index strategies (from strategy data)
  },
  {
    id: "spot",
    name: "Spot DTFs",
    tagline: "Actively managed token positions",
    description:
      "Direct spot token exposure managed by experienced strategy authors. Deploy discretionary or rules-based strategies with full activity transparency.",
    icon: "flow",
    color: "from-cyan-500 to-blue-600",
    benefits: [
      "Direct onchain asset exposure",
      "Complete trade activity log",
      "Manager-driven strategy flexibility",
    ],
    example: "AI narrative spot positions",
    count: 3,
  },
  {
    id: "perpetual",
    name: "Perpetual DTFs",
    tagline: "Leveraged long, short, or hedged strategies",
    description:
      "Harness perpetual futures for hedging, directional exposure, or market-making. High-risk, high-reward strategies settled in USDC.",
    icon: "arrow",
    color: "from-orange-500 to-red-600",
    benefits: [
      "Long or short directional exposure",
      "Market-making strategies",
      "Exposure limits per manager",
    ],
    example: "BTC 5x long perpetual",
    count: 15,
    riskLevel: "high",
  },
];

// ============================================================================
// TRENDING STRATEGIES (TABLE DATA)
// ============================================================================
export interface Strategy {
  id: string;
  ticker: string;
  name: string;
  type: "Index" | "Spot" | "Perpetual";
  direction?: "Long" | "Short" | "Market Making" | "Neutral";
  leverage?: number | null;
  mcap: number;
  change24h: number;
  apy: number;
  baseToken: "USDC";
  liveDays: number;
  manager: string;
  managerAvatar?: string;
  description?: string;
  performanceData?: number[]; // for sparkline
  capacity?: number; // in $M, remaining fund capacity
  capacityFilled?: number; // 0–1, share of capacity already deposited
  listLabel?: string; // short descriptor shown under the ticker in the homepage list
  returnSource?: string;
}

export const STRATEGIES: Strategy[] = [
  {
    id: "top-5-index",
    ticker: "$TOP5",
    name: "Top 5 Crypto Index",
    type: "Index",
    direction: "Neutral",
    leverage: null,
    mcap: 425.12,
    change24h: 2.34,
    apy: 15.62,
    baseToken: "USDC",
    liveDays: 45,
    manager: "Sarah",
    managerAvatar: "S",
    description: "Diversified index of top 5 cryptocurrencies by market cap, rebalanced weekly.",
    performanceData: [40, 42, 45, 48, 50, 52, 55, 58, 60, 63, 65, 68],
    capacity: 5,
    returnSource: "Rules-based rebalancing",
    capacityFilled: 0.76,
    listLabel: "Top 5 Crypto Index",
  },
  {
    id: "btc-5x-short",
    ticker: "$BTC5XShort",
    name: "BTC 5X Short Perpetual",
    type: "Perpetual",
    direction: "Short",
    leverage: 5,
    mcap: 192.04,
    change24h: 0.0,
    apy: 100.0,
    baseToken: "USDC",
    liveDays: 10,
    manager: "Rahul",
    managerAvatar: "R",
    description: "Directional short exposure to Bitcoin via perpetual futures.",
    performanceData: [45, 52, 48, 61, 55, 67, 58, 72, 68, 75, 82, 85],
    capacity: 2,
    returnSource: "Directional funding capture",
    capacityFilled: 0.62,
    listLabel: "Perpetual Short Vault",
  },
  {
    id: "ai-narrative",
    ticker: "$AI",
    name: "AI Narrative Spot",
    type: "Spot",
    direction: "Neutral",
    leverage: null,
    mcap: 89.45,
    change24h: 5.67,
    apy: 8.23,
    baseToken: "USDC",
    liveDays: 22,
    manager: "Sarah",
    managerAvatar: "S",
    description: "Actively managed spot positions in AI-related tokens.",
    performanceData: [35, 38, 41, 44, 48, 52, 55, 58, 62, 65, 68, 72],
    capacity: 3,
    returnSource: "Discretionary spot allocation",
    capacityFilled: 0.55,
    listLabel: "Generative Sector Basket",
  },
  {
    id: "tao-5x-long",
    ticker: "$TAO5XLong",
    name: "Tao 5X Long Perpetual",
    type: "Perpetual",
    direction: "Long",
    leverage: 5,
    mcap: 166.87,
    change24h: 0.0,
    apy: 10.84,
    baseToken: "USDC",
    liveDays: 6,
    manager: "Rahul",
    managerAvatar: "R",
    description: "Long exposure to TAO with 5x leverage on perpetual futures.",
    performanceData: [30, 35, 38, 42, 40, 48, 52, 55, 58, 60, 62, 65],
    capacity: 2,
    returnSource: "Directional funding capture",
    capacityFilled: 0.48,
    listLabel: "Bittensor Momentum",
  },
  {
    id: "hype-5x-long",
    ticker: "$HYPE5XLong",
    name: "Hype 5X Long DTF",
    type: "Perpetual",
    direction: "Long",
    leverage: 5,
    mcap: 121.81,
    change24h: -4.98,
    apy: -1.94,
    baseToken: "USDC",
    liveDays: 5,
    manager: "Rahul",
    managerAvatar: "R",
    description: "Leveraged exposure to trending tokens via perpetual futures.",
    performanceData: [55, 58, 60, 62, 58, 54, 50, 48, 45, 42, 40, 38],
    capacity: 1.5,
    returnSource: "Directional momentum",
    capacityFilled: 0.34,
    listLabel: "Hyperliquid Trend",
  },
  {
    id: "tao-5x-short",
    ticker: "$TAO5XShort",
    name: "TAO 5X Short Perpetual",
    type: "Perpetual",
    direction: "Short",
    leverage: 5,
    mcap: 52.82,
    change24h: 0.0,
    apy: 100.0,
    baseToken: "USDC",
    liveDays: 11,
    manager: "Kushagra",
    managerAvatar: "K",
    description: "Short directional exposure to TAO tokens.",
    performanceData: [40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 88, 90],
    capacity: 1.5,
    returnSource: "Directional funding capture",
  },
  {
    id: "perp-market-making",
    ticker: "$PerpMM",
    name: "Perpetual Market Making",
    type: "Perpetual",
    direction: "Market Making",
    leverage: null,
    mcap: 14.3,
    change24h: -0.77,
    apy: -64.35,
    baseToken: "USDC",
    liveDays: 11,
    manager: "Kushagra",
    managerAvatar: "K",
    description: "Market making strategies on perpetual futures contracts.",
    performanceData: [45, 42, 40, 38, 35, 32, 30, 28, 25, 23, 20, 18],
    capacity: 1,
    returnSource: "Spread and rebate capture",
    capacityFilled: 0.21,
    listLabel: "Delta-Neutral Maker",
  },
  {
    id: "btc-short-10x",
    ticker: "$BTCShort10x",
    name: "BTC Short 10X",
    type: "Perpetual",
    direction: "Short",
    leverage: 10,
    mcap: 13.6,
    change24h: 0.0,
    apy: -6.94,
    baseToken: "USDC",
    liveDays: 3,
    manager: "Kushagra",
    managerAvatar: "K",
    description: "Highly leveraged short position on Bitcoin.",
    performanceData: [50, 48, 46, 44, 42, 40, 38, 36, 34, 32, 30, 28],
    capacity: 1,
    returnSource: "Directional funding capture",
  },
];

// ============================================================================
// SECTION: HOW IT WORKS
// ============================================================================
export const HOW_IT_WORKS = {
  eyebrow: "How it works",
  heading: "Two sides of the same fund.",
  // Homepage title, styled like Capabilities (two lines).
  headingLines: ["Two Sides, One Ecosystem."],
  description:
    "Managers launch strategies in minutes. LPs pick the ones they believe in and deposit in one click. Every DTF runs on-chain, so both sides see the same numbers.",
  managers: {
    eyebrow: "For DTF Managers",
    heading: "Your skills. A new way to earn.",
    body: "Already have a trading strategy? Create your own fund, build a following and give others a way to participate in your strategy.",
    // Value flow: nodes joined by labelled edges (edges[i] sits between nodes[i] and nodes[i+1]).
    flow: { nodes: ["Your Strategy", "On-chain Vault", "Fee Revenue"], edges: ["deploy", "TVL"] },
    steps: [
      { number: "01", title: "Get verified", body: "Complete a quick KYC check to unlock manager access." },
      { number: "02", title: "Pick a DTF template", body: "Start from a ready-made Index, Spot, or Perp template." },
      { number: "03", title: "Make it yours", body: "Pick your tokens, set a risk level, and choose your fees." },
      { number: "04", title: "Launch in one tap", body: "Your non-custodial vault goes live on Base." },
      { number: "05", title: "Grow and earn", body: "Watch TVL grow while fees accrue to you automatically." },
    ],
    cta: { text: "Launch a DTF", href: LINKS.APP.dashboard },
    footnote: ["Python SDK", "CCXT", "REST API"],
  },
  lps: {
    eyebrow: "For Liquidity Providers",
    heading: "Find a strategy that works for you.",
    body: "Don't have the time to actively trade? Discover strategies from other traders and allocate your capital to funds that align with your preferences and risk appetite.",
    flow: { nodes: ["Your Wallet", "Audited Vault", "Growing NAV"], edges: ["USDC", "vault shares"] },
    steps: [
      {
        number: "01",
        title: "Pick a strategy",
        body: "Compare DTFs by live performance, holdings, and risk limits, all verified on-chain.",
      },
      {
        number: "02",
        title: "Deposit in one click",
        body: "Send USDC from any Web3 wallet and receive vault shares that represent your stake.",
      },
      {
        number: "03",
        title: "Watch it compound",
        body: "Track NAV in real time while automated risk limits run in the background.",
      },
      {
        number: "04",
        title: "Reinvest or withdraw",
        body: "Let returns compound, or redeem your shares for the underlying tokens once the lock-in period ends.",
      },
      {
        number: "05",
        title: "Track and manage your portfolio",
        body: "See all your assets, positions, and performance in one place. Monitor, manage, and make decisions from a single, clean dashboard.",
      },
    ],
    cta: { text: "Explore DTFs", href: LINKS.APP.explore },
    details: { text: "View details", href: LINKS.SITE.liquidityProviders },
    footnote: ["Non-custodial", "ERC-4626 vaults"],
  },
};

// ============================================================================
// TWO AUDIENCES SECTION
// ============================================================================
export const AUDIENCES = {
  lp: {
    title: "For Liquidity Providers",
    heading: "Invest in curated strategies",
    benefits: [
      "Access expert-managed Index, Spot and Perpetual strategies",
      "Transparent on-chain performance and holdings",
      "Deposit in USDC, earn in DTF shares",
      "Withdraw anytime, subject to fund liquidity",
      "Real-time dashboard with full position history",
    ],
    cta: { text: "Start Earning", href: LINKS.APP.explore },
  },
  manager: {
    title: "For DTF Managers",
    heading: "Launch your own strategy",
    benefits: [
      "Access to capital from institutional LPs",
      "Performance-based fee structure",
      "Launch Index, Spot or Perpetual DTFs",
      "Build your public track record and reputation",
      "Join the leaderboard and earn recognition",
    ],
    cta: { text: "Apply as Manager", href: LINKS.APP.dashboard },
  },
};

// ============================================================================
// WHY DEXPONENT (FEATURES BENTO GRID)
// ============================================================================
export const FEATURES = [
  {
    id: "multi-strategy",
    title: "Three strategy types",
    description: "Index for passive diversification, Spot for active management, Perpetual for leveraged trades.",
    icon: "layers",
    color: "violet",
  },
  {
    id: "transparent",
    title: "100% on-chain",
    description: "Every allocation, trade and withdrawal is recorded on the blockchain and visible to all.",
    icon: "globe",
    color: "cyan",
  },
  {
    id: "usdc-native",
    title: "USDC settlement",
    description: "Deposit and withdraw in USDC stablecoin. Earn in DTF shares, withdraw the upside.",
    icon: "coin",
    color: "emerald",
  },
  {
    id: "flexible",
    title: "Flexible timeframes",
    description: "No lockups. Withdraw anytime subject to each fund's liquidity and settlement period.",
    icon: "clock",
    color: "orange",
  },
  {
    id: "professional",
    title: "Professional managers",
    description: "Expert strategists run each DTF within transparent, onchain-enforced rules and limits.",
    icon: "badge",
    color: "rose",
  },
  {
    id: "audited",
    title: "Security audited",
    description: "Smart contracts reviewed by Hacken. Non-custodial design means only you control your funds.",
    icon: "shield",
    color: "blue",
  },
];

// ============================================================================
// SECURITY & TRUST
// ============================================================================
export const SECURITY = {
  heading: "Built on trust and transparency",
  audit: {
    partner: "Hacken",
    link: "https://hacken.io",
    status: "Audited",
  },
  network: {
    name: "Base",
    description: "Low-cost, Ethereum-secured settlement layer.",
    link: "https://base.org",
  },
  trustPoints: [
    {
      title: "Smart contracts audited",
      description: "Hacken conducted a comprehensive security review.",
      link: "View audit report",
      href: LINKS.DOCS.audit,
    },
    {
      title: "Non-custodial",
      description: "Only you hold the keys. Dexponent never holds user funds.",
      link: "Read docs",
      href: "https://docs.dexponent.com",
    },
    {
      title: "Transparent on-chain",
      description: "Every action is logged and immutable on Base mainnet.",
      link: "View docs",
      href: "https://docs.dexponent.com",
    },
    {
      title: "Manager approval",
      description: "New DTFs are reviewed before launch to ensure compliance.",
      link: "Beta guide",
      href: LINKS.SITE.beta,
    },
  ],
  partnerLogos: [
    { name: "Base", href: "https://base.org" },
    { name: "Hacken", href: "https://hacken.io" },
    { name: "Uniswap", href: "https://uniswap.org" },
    { name: "Aave", href: "https://aave.com" },
    { name: "Compound", href: "https://compound.finance" },
  ],
};

// ============================================================================
// COMMUNITY SECTION
// ============================================================================
export const COMMUNITY = {
  heading: "Join the community",
  subheading: "Connect with managers and LPs building the future of onchain funds.",
  socialChannels: [
    {
      name: "X / Twitter",
      handle: "@0xDexponent",
      icon: "twitter",
      href: "https://x.com/0xDexponent",
      memberCount: 3200,
    },
    {
      name: "Discord",
      handle: "dexponent",
      icon: "discord",
      href: "https://discord.gg/dexponent",
      memberCount: 1850,
    },
    {
      name: "Telegram",
      handle: "dexponent",
      icon: "telegram",
      href: "https://t.me/dexponent",
      memberCount: 4200,
    },
    {
      name: "GitHub",
      handle: "0xDexponent",
      icon: "github",
      href: "https://github.com/0xDexponent",
      memberCount: 45,
    },
  ],
  latestPosts: [
    {
      date: "Oct 8, 2024",
      title: "Perpetual DTFs now live: High-leverage strategies for experienced traders",
      href: LINKS.SITE.blog,
    },
    {
      date: "Oct 1, 2024",
      title: "Manager spotlight: Rahul's BTC 5X strategies cross $500k TVL",
      href: LINKS.SITE.blog,
    },
    {
      date: "Sep 25, 2024",
      title: "Q3 transparency report: 24 live strategies, 8 managers, $2.8M TVL",
      href: LINKS.SITE.blog,
    },
  ],
  leaderboard: {
    title: "Top managers this month",
    managers: [
      { name: "Rahul", apy: 45.2, strategies: 4, avatar: "R" },
      { name: "Sarah", apy: 28.5, strategies: 2, avatar: "S" },
      { name: "Kushagra", apy: 15.3, strategies: 3, avatar: "K" },
      { name: "Alex", apy: 12.8, strategies: 2, avatar: "A" },
      { name: "Jordan", apy: 8.5, strategies: 1, avatar: "J" },
    ],
  },
};

// ============================================================================
// FAQ
// ============================================================================
// Homepage FAQ: DTF Managers only. Every answer is taken from docs.dexponent.com (v0.99 beta):
// getting-started, DTF manager guide, DTF types, fees-and-costs, beta-scope-and-risks.
export const FAQ = [
  {
    question: "How do I become a DTF Manager?",
    answer:
      "Sign in to the beta app, verify your email and connect the wallet you plan to use on Base, then open the manager creation flow. During the beta, manager onboarding and deployment are reviewed by the Dexponent team, so a saved draft or a submission does not mean your DTF is live yet. No DXP purchase or staking is required.",
  },
  {
    question: "What kinds of DTFs can I launch?",
    answer:
      "Three templates: Index (a basket with target asset weights that total 100%), Spot (actively managed spot exposure) and Perpetual (derivatives trading through Hyperliquid). Assets, markets and actions are limited to those enabled in the beta, and the manager flow does not run arbitrary custom strategy code.",
  },
  {
    question: "How do I earn as a DTF Manager?",
    answer:
      "Through performance fees on gains above the DTF's high-water mark, a vault-wide calculation. Fees are accounted for by minting new DTF shares to the configured fee recipients, split between you and the protocol. These shares are not an immediate USDC payout: their value is realised on redemption, subject to liquidity. Confirm the exact rates in your deployed DTF's configuration.",
  },
  {
    question: "How do I manage and rebalance a live DTF?",
    answer:
      "It depends on the type. Index: propose new target weights, activate them after any delay, then execute the rebalance as a separate step, since it does not happen automatically on a schedule. Spot: execute supported trades, adjust exposure and watch base-asset liquidity. Perpetual: manage positions and collateral, monitor margin, funding and liquidation exposure, and return collateral for withdrawals. Always track each action to its final status.",
  },
  {
    question: "What should I check before inviting LPs?",
    answer:
      "Confirm the deployed configuration, not just the form: DTF type, Base contract address, deposit asset, fee setup and manager controls. Describe what you trade, how you size positions and when you rebalance or exit, and never present a target return as guaranteed. The beta runs on Base mainnet with real assets, so test a small deposit and withdrawal first.",
  },
];

// LP / investor FAQ (Liquidity Providers page): the questions people ask before putting money in a
// strategy vault, answered from the Dexponent docs v0.99 (LP guide, fees and costs, beta scope and
// risks, how the protocol works, getting started).
export const LP_FAQ = [
  {
    question: "How do I deposit into a DTF?",
    answer:
      "Connect your wallet on Base mainnet and hold the DTF's accepted deposit asset plus a little ETH on Base for gas. Open the DTF in the app, enter an amount and review the estimated shares and costs. Approve the token spend if asked (an approval alone does not deposit), then confirm the deposit and wait for its confirmed status before checking your share balance.",
  },
  {
    question: "What do I own after depositing, and how does my value change?",
    answer:
      "You receive DTF shares: proportional participation in that vault, not a fixed-value receipt. Their value follows the DTF's net asset value (NAV) per share, after trading results and costs. If a DTF's NAV rises from 10,000 to 11,000 USDC with 10,000 shares, each share moves from about 1.00 to 1.10 USDC; if NAV falls, so does your share value.",
  },
  {
    question: "Can I withdraw at any time?",
    answer:
      "You can request a redemption of your shares for the available base asset, but the beta makes no instant-withdrawal promise. Spot and Index redemptions depend on liquidity and execution and may need a refreshed quote. Perpetual redemptions can create a pending USDC claim that settles in parts. Lock periods, pauses or a stale valuation can also block an action.",
  },
  {
    question: "What fees will I pay?",
    answer:
      "Managers earn a performance fee on gains above the DTF's high-water mark, so a recovery to a previous peak is not charged twice. It is taken by minting fee shares, which dilutes existing holders rather than charging your wallet. You also pay network gas, trading fees and slippage, and for Perpetual DTFs funding. Rates are set per DTF: check its configuration before depositing.",
  },
  {
    question: "Is my capital protected? What are the main risks?",
    answer:
      "No. There is no principal protection, insurance or guaranteed return, and a DTF can lose money. Key risks are market and strategy losses, smart contract and integration issues, manager and admin control during the beta, liquidity and slippage, stale valuations, and for Perpetual DTFs leverage, liquidation and funding. The beta uses real assets, so start with an amount you are comfortable testing.",
  },
];

// ============================================================================
// FINAL CTA
// ============================================================================
export const FINAL_CTA = {
  heading: "Ready to launch or invest?",
  subheading: "Start earning with Dexponent today.",
  ctas: [
    { text: "Launch App", href: LINKS.APP.explore },
    { text: "Become a Manager", href: LINKS.APP.dashboard },
  ],
};

// ============================================================================
// TOKEN CYLINDER (below hero stats)
// ============================================================================
// Keep an odd number of tokens so back-of-cylinder tokens sit between the front ones.
export const TOKEN_CYLINDER = {
  label: "Assets you can trade through DTFs",
  tokens: [
    { symbol: "BTC", name: "Bitcoin", icon: "/images/tokens/btc.svg" },
    { symbol: "ETH", name: "Ethereum", icon: "/images/tokens/eth.svg" },
    { symbol: "SOL", name: "Solana", icon: "/images/tokens/sol.svg" },
    { symbol: "BNB", name: "BNB", icon: "/images/tokens/bnb.svg" },
    { symbol: "XRP", name: "XRP", icon: "/images/tokens/xrp.svg" },
    { symbol: "ADA", name: "Cardano", icon: "/images/tokens/ada.svg" },
    { symbol: "AVAX", name: "Avalanche", icon: "/images/tokens/avax.svg" },
    { symbol: "DOGE", name: "Dogecoin", icon: "/images/tokens/doge.svg" },
    { symbol: "LINK", name: "Chainlink", icon: "/images/tokens/link.svg" },
    { symbol: "DOT", name: "Polkadot", icon: "/images/tokens/dot.svg" },
    { symbol: "MATIC", name: "Polygon", icon: "/images/tokens/matic.svg" },
    { symbol: "UNI", name: "Uniswap", icon: "/images/tokens/uni.svg" },
    { symbol: "AAVE", name: "Aave", icon: "/images/tokens/aave.svg" },
    { symbol: "USDC", name: "USD Coin", icon: "/images/tokens/usdc.svg" },
    { symbol: "USDT", name: "Tether", icon: "/images/tokens/usdt.svg" },
    { symbol: "LTC", name: "Litecoin", icon: "/images/tokens/ltc.svg" },
    { symbol: "ATOM", name: "Cosmos", icon: "/images/tokens/atom.svg" },
  ],
};

// ============================================================================
// RISK & FEES STRIP (homepage, before the FAQ)
// ============================================================================
// v2: the essentials an investor needs before depositing, in plain words, on the page itself
// rather than only inside the FAQ. Wording mirrors the FAQ and the risk disclosure.
// ============================================================================
// INTRO STATEMENT (below the hero)
// ============================================================================
export const INTRO_STATEMENT = {
  // v2: shortened (was ~70 words) and one consistent name for DTF across the site.
  body: "DTFs (Decentralized Token Funds) are onchain funds that work like ETFs, but every holding and trade is visible, and your shares stay in your wallet. Invest in one with a single deposit, or launch your own.",
};

// ============================================================================
// CAPABILITIES (pinned horizontal feature scroll, Figma 295:507)
// ============================================================================
// `scene` is the live WebGL graphic (components/effects/FeatureScene.tsx). `image` + `shot`
// (the screenshot's Figma box inside the 394×330 card) are the no-WebGL fallback only.
export const CAPABILITIES = {
  eyebrow: "CAPABILITIES",
  headingLines: ["Everything to manage, trade, and grow", "all in one place."],
  features: [
    {
      title: "Track & Manage Your Portfolio",
      body: "See all your assets, positions, and performance in one place. Monitor, manage, and make decisions from a single, clean dashboard.",
      scene: "portfolio" as const,
      image: "/images/capabilities/shot-portfolio.png",
      shot: { w: 270.5, h: 200.5 },
    },
    {
      title: "One-Tap Deposit",
      body: "Skip the complicated steps. Deposit into any strategy with a single tap and start putting your assets to work instantly.",
      scene: "deposit" as const,
      image: "/images/capabilities/shot-deposit.png",
      shot: { w: 268.5, h: 196.5 },
    },
    {
      title: "Launch Your Own DTF Strategy",
      body: "Create and launch your own DTF strategy in minutes. Set your allocation, customize your approach, and share it with the community.",
      scene: "launch" as const,
      image: "/images/capabilities/shot-launch.png",
      shot: { w: 265.5, h: 201.5 },
    },
    {
      title: "Discover Top Strategies",
      body: "Explore DTF strategies built by the community, compare performance, and invest in the ones that match your goals.",
      scene: "discover" as const,
      image: "/images/capabilities/shot-discover.png",
      shot: { w: 267, h: 201.5 },
    },
  ],
};

// Capabilities bento (CapabilitiesBento): tile eyebrows + the launch tile's CTA. Titles and
// bodies come from CAPABILITIES.features.
export const CAPABILITIES_BENTO = {
  // reading order: discover → deposit → launch → portfolio
  discover: { eyebrow: "Discover" },
  deposit: { eyebrow: "Deposit" },
  launch: { eyebrow: "Launch" },
  portfolio: { eyebrow: "Portfolio" },
};

// ============================================================================
// JOIN NUDGE BANNER (above footer)
// ============================================================================
export const NUDGE_BANNER = {
  heading: "Your Trades. Your Strategy. Your Funds.",
  body: "Start your own fund, build your following and explore a new way to earn from your trading skills.",
  primary: { text: "Explore DTFs", href: LINKS.APP.explore },
  secondary: { text: "Launch DTF", href: LINKS.APP.dashboard },
};

// ============================================================================
// NAV MEGA MENU
// ============================================================================
export const NAV_MENU = {
  links: [
    { label: "Home", href: "/" },
    { label: "Explore DTFs", href: LINKS.APP.explore },
    { label: "Launch DTF", href: LINKS.APP.dashboard },
    { label: "Protocol", href: "/protocol" },
    { label: "Beta Guide", href: "/beta" },
    { label: "Liquidity Providers", href: LINKS.SITE.liquidityProviders },
    { label: "Docs", href: LINKS.DOCS.home },
  ],
  feature: {
    eyebrow: "Live on Beta",
    title: "Launch your own DTF",
    body: "Index, Spot or Perpetual strategies with a public, onchain track record.",
    cta: { text: "Launch DTF", href: LINKS.APP.dashboard },
  },
  tagline: "Onchain funds for everyone.",
  social: LINKS.SOCIAL,
};

// ============================================================================
// FOOTER
// ============================================================================
export const FOOTER = {
  tagline: "Onchain funds for everyone.",
  homeHref: "/",
  // v2: grouped by what the reader wants to do (use the product / learn / about us / community).
  links: {
    product: [
      { label: "Explore DTFs", href: LINKS.APP.explore },
      { label: "Launch a DTF", href: LINKS.APP.dashboard },
      { label: "Liquidity Providers", href: LINKS.SITE.liquidityProviders },
    ],
    learn: [
      { label: "Protocol", href: "/protocol" },
      { label: "Beta Guide", href: "/beta" },
      { label: "Docs", href: LINKS.DOCS.home },
      { label: "Audit Report", href: LINKS.DOCS.audit },
    ],
    company: [
      { label: "About us", href: LINKS.SITE.about },
      { label: "News", href: "/pressrelease" },
      { label: "Blog", href: LINKS.SITE.blog },
      { label: "Contact us", href: LINKS.SITE.contact },
    ],
    community: LINKS.SOCIAL,
  },
  legalLinks: [
    { label: "Terms of Use", href: LINKS.SITE.terms },
    { label: "Privacy Policy", href: LINKS.SITE.privacy },
    { label: "Risk Disclosure", href: LINKS.SITE.risk },
  ],
  riskDisclaimer:
    "Base mainnet beta. Digital assets can lose all value. DTF shares are not bank deposits; returns and withdrawals are not guaranteed. Future asset classes are subject to availability and eligibility. ",
  riskDisclaimerLink: "Read the risks.",
  riskDisclaimerHref: LINKS.SITE.risk,
  copyright: `© ${new Date().getFullYear()} Dexponent. All Rights Reserved.`,
};

// ============================================================================
// PROTOCOL PAGE (/protocol)
// ============================================================================
export const PROTOCOL = {
  hero: {
    eyebrow: "The protocol",
    heading: "Tokenized assets, managed by DTFs.",
    subheading: "Index, Spot and Perpetual strategies. Base mainnet beta.",
    lede: "Value that flows on-chain",
  },
  valueProps: [
    {
      title: "Composability",
      body: "Choose a supported DTF template and its enabled assets and trading routes.",
      icon: "stack",
    },
    {
      title: "Ownership",
      body: "Hold DTF shares representing your participation. Vault and venue assets have separate manager and admin controls.",
      icon: "flow",
    },
    {
      title: "Base beta",
      body: "LP flows run on Base. Perpetual strategies also use Hyperliquid and collateral settlement.",
      icon: "globe",
    },
    {
      title: "Controls",
      body: "Configured limits and transaction checks help manage risk. They do not guarantee safety or returns.",
      icon: "shield",
    },
  ],
  howItWorks: {
    eyebrow: "How DTFs work",
    heading: "Strategies expressed as code.",
    items: [
      {
        title: "DTF lifecycle",
        body: "Managers configure DTFs; LPs deposit supported base assets and receive shares. The team controls beta onboarding and authorised protocol actions.",
      },
      {
        title: "Performance tracking",
        body: "Review NAV, share value and strategy activity where available. Historical returns and example charts do not predict future results.",
      },
      {
        title: "Composability",
        body: "Index and Spot DTFs use supported trading integrations. Perpetual DTFs use Hyperliquid. Tokenized stocks, bonds and gold are part of the expansion vision.",
      },
      {
        title: "DTF shares",
        body: "Shares track participation in a DTF, not a fixed principal balance. Fees, market moves, liquidity and settlement affect their value and redemption.",
      },
    ],
  },
  trust: {
    eyebrow: "Computational DeFi Trust",
    heading: "Rules you can verify onchain.",
    pillars: [
      {
        title: "Defined permissions",
        body: "Smart contracts enforce supported checks. Managers, admins and operational services retain defined roles during the beta.",
      },
      {
        title: "On-chain verifiability",
        body: "Inspect available transactions and configuration. Some Index target changes have activation delays; not every action is time-locked.",
      },
      {
        title: "Valuation and settlement",
        body: "NAV can depend on external data and venue balances. Stale data, collateral transfers or safety controls can delay operations.",
      },
      {
        title: "Aligned incentives",
        body: "Configured performance fees use a DTF-level high-water mark and fee shares. LP outcomes depend on strategy results and costs. Beta rewards are separate from investment returns.",
      },
    ],
  },
  roles: [
    {
      title: "Liquidity providers",
      body: "Deposit supported assets and receive DTF shares. Share value reflects performance, fees and costs.",
    },
    {
      title: "DTF strategy",
      body: "Assets follow the selected strategy. Withdrawals follow its liquidity, lock and settlement rules.",
    },
    {
      title: "DTF managers",
      body: "Operate within configured permissions. Performance fees apply under the DTF's high-water-mark rules.",
    },
  ],
  resources: {
    eyebrow: "Resources to get started",
    heading: "Learn, integrate, and build with our resources.",
    cards: [
      {
        title: "Documentation",
        body: "Guides for LPs and DTF managers to explore platform features — all in one place.",
        cta: { text: "Know more", href: "https://docs.dexponent.com" },
      },
      {
        title: "Beta guide",
        body: "Understand the Base beta, current features, deferred token dynamics and the risks of participating.",
        cta: { text: "Beta guide", href: "https://docs.dexponent.com/beta-scope-and-risks" },
      },
    ],
  },
  developers: {
    eyebrow: "Developers",
    heading: "Build for tokenized assets on Dexponent.",
    sub: "Build with us",
    items: [
      {
        title: "DTF documentation",
        body: "Read current beta guides, supported DTF types and the protocol lifecycle.",
      },
      {
        title: "Supported integrations",
        body: "Build against interfaces and assets confirmed by the team. Not every protocol or trading route is supported.",
      },
      {
        title: "Performance data",
        body: "Understand NAV, share accounting and transaction records. External venue data and settlement have additional dependencies.",
      },
    ],
  },
  community: {
    eyebrow: "Community & support",
    heading: "Join an active developer community.",
    body: "Collaborate, share ideas, and contribute to the evolution of the Dexponent ecosystem — where DTF managers and LPs build the future of on-chain asset management together.",
    ctas: {
      primary: { text: "Join Telegram", href: LINKS.COMMUNITY.telegram },
      secondary: { text: "Join Discord", href: LINKS.COMMUNITY.discord },
    },
  },
};

// ============================================================================
// BETA PAGE (/beta)
// ============================================================================
export const BETA_PAGE = {
  hero: {
    eyebrow: "Base mainnet beta",
    heading: "DTF beta on Base.",
    body: "Explore Index, Spot and Perpetual DTFs using real assets on Base mainnet. A DTF is an onchain strategy vault: managers operate the strategy and LPs hold shares in it.",
  },
  types: [
    { name: "Index DTFs", body: "A basket of supported assets with manager-set target weights." },
    { name: "Spot DTFs", body: "Active trading of supported spot assets." },
    {
      name: "Perpetual DTFs",
      body: "Supported perpetual strategies through Hyperliquid, with additional margin and settlement risks.",
    },
  ],
  participation: {
    heading: "Join as an LP or launch a DTF.",
    body: "LP participation is open, subject to applicable eligibility and DTF terms. Manager deployment requires an invitation or approval. You can explore the creation flow before completing manager onboarding; launching requires the relevant access.",
    ctas: [
      { text: "Explore DTFs", href: LINKS.APP.explore },
      { text: "Launch DTF", href: LINKS.APP.dashboard },
    ],
    // Participate banner: eyebrow + one tile per side.
    eyebrow: "Participate",
    lead: "Two ways in, one onchain vault.",
    paths: [
      {
        tag: "For LPs",
        title: "Join as an LP",
        body: "Browse live DTFs and deposit into the strategies you choose. Open to LPs, subject to eligibility and each DTF's terms.",
        cta: "Join us",
      },
      {
        tag: "For managers",
        title: "Launch a DTF",
        body: "Turn your strategy into an onchain fund. Launching needs an invitation or approval; you can explore the creation flow first.",
        cta: "Launch DTF",
      },
    ],
  },
  roadmap: {
    eyebrow: "Roadmap",
    // Asset classes on the roadmap; only crypto is live today.
    items: [
      { id: "crypto", label: "Crypto", status: "Live on Base", live: true, body: "DTFs built from crypto assets. Available today in the beta on Base." },
      { id: "equities", label: "Tokenized equities", status: "Roadmap", body: "Tokenized stocks as DTF building blocks, where issuers and regions allow." },
      { id: "bonds", label: "Bonds", status: "Roadmap", body: "Tokenized fixed income for more yield-focused strategies. Not available yet." },
      { id: "gold", label: "Gold", status: "Roadmap", body: "Tokenized gold as a building block for diversified DTFs. Not available yet." },
      { id: "more", label: "Other asset classes", status: "Roadmap", body: "More assets as supported issuers, integrations and liquidity come online." },
    ],
    heading: "What comes next.",
    body: "Our vision spans crypto, tokenized equities, bonds, gold and other asset classes. This is a roadmap, not a list of currently tradable products. Availability depends on supported issuers, integrations, liquidity and regional access requirements.",
  },
  disclosures: {
    eyebrow: "Before you deposit",
    heading: "Returns, fees and rewards.",
    titles: ["Returns and withdrawals", "Beta rewards (bDXP)", "Administration"],
    links: [
      { label: "Fees", href: "https://docs.dexponent.com/fees-and-costs" },
      { label: "Risks", href: "https://docs.dexponent.com/beta-scope-and-risks" },
    ],
    paragraphs: [
      "DTF performance can be positive or negative. Check the configured fees before depositing. Withdrawals depend on lock periods, available liquidity and settlement; Perpetual withdrawals may queue and settle in parts.",
      "bDXP is a separate beta reward token. Campaigns apply only when announced, under their published terms. There is no promised market value, production DXP conversion, staking return or revenue share.",
      "Core-team administration remains in place during beta. Production tokenomics and governance are deferred.",
    ],
  },
  quickLinks: [
    { label: "Getting started", href: "https://docs.dexponent.com/getting-started" },
    { label: "Fees", href: "https://docs.dexponent.com/fees-and-costs" },
    { label: "Risks", href: "https://docs.dexponent.com/beta-scope-and-risks" },
    { label: "Terms", href: LINKS.SITE.terms },
    { label: "Privacy", href: LINKS.SITE.privacy },
  ],
};

// ============================================================================
// PRESS RELEASE PAGE (/pressrelease)
// ============================================================================
export interface PressPost {
  id: string;
  category: string;
  title: string;
  excerpt?: string;
  readTime: string;
  date: string;
  href: string;
}

export const PRESS_RELEASE = {
  eyebrow: "Press release",
  heading: "News and insights on Dexponent strategies",
  notice:
    "Historical announcements may describe earlier products or plans. They are not current offers. For today's Base beta, read the DTF beta guide.",
  noticeLinkText: "DTF beta guide",
  // Title block above the post grid (same SectionHeader as the DTF guide)
  list: {
    eyebrow: "Newsroom",
    headingLines: ["Announcements,", "research and updates."],
    aside: "Every post from the Dexponent blog, newest first. Filter by topic to narrow the list.",
  },
  // Ordered as published on dexponent.com; render code decides sort/feature order.
  posts: [
    {
      id: "defai-explained",
      category: "Institutional",
      title: "DeFAI Explained, The Rise of AI-Powered DeFi",
      excerpt:
        "For decades, traditional finance (TradFi) held majority power over the financial ecosystem, relying heavily on centralised institutions like banks.",
      readTime: "5 min read",
      date: "Jan 24, 2025",
      href: "https://medium.com/@Dexponent/defai-explained-the-rise-of-ai-powered-defi-219d3d33da19",
    },
    {
      id: "litepaper-announcement",
      category: "Institutional",
      title: "Dexponent Litepaper Announcement",
      excerpt:
        "Dropping our official Litepaper, a revolution has just begun. This litepaper explains how Dexponent Protocol helps institutions build secure and verifiable on-chain yield strategies.",
      readTime: "5 min read",
      date: "Nov 24, 2023",
      href: "https://medium.com/@Dexponent/dexponent-litepaper-announcement-41f78089c777",
    },
    {
      id: "dvt-institutional-partners",
      category: "Institutional",
      title: "Dexponent introduces DVT for its Institutional Partners",
      readTime: "5 min read",
      date: "Nov 24, 2023",
      href: "https://medium.com/@Dexponent/dexponent-introduces-dvt-for-its-institutional-partners-4089666eef48",
    },
    {
      id: "chainlink-build",
      category: "Liquid Staking",
      title: "Institutional Liquid Staking Platform Dexponent Joins Chainlink BUILD",
      readTime: "5 min read",
      date: "Nov 24, 2023",
      href: "https://medium.com/@Dexponent/institutional-liquid-staking-platform-dexponent-joins-chainlink-build-cfda29ec58cb",
    },
    {
      id: "liquid-staking-101",
      category: "Institutional",
      title: "Liquid Staking 101: A Guide for Institutional Investors",
      readTime: "5 min read",
      date: "Nov 24, 2023",
      href: "https://medium.com/@Dexponent/https-dexponent-xyz-liquid-staking-101-a-guide-for-institutional-investors-159f497d73fb",
    },
    {
      id: "staking-mainstream-adoption",
      category: "Institutional",
      title: "Institutional Staking: A Catalyst for Mainstream Crypto Adoption",
      excerpt:
        "With headlines filling up with stories of skyrocketing valuations, groundbreaking technologies, and many regulatory developments, it is obvious that we are in the beginning of a new era.",
      readTime: "5 min read",
      date: "Oct 25, 2023",
      href: "https://medium.com/@Dexponent/institutional-staking-a-catalyst-for-mainstream-crypto-adoption-6a17c35a289a",
    },
    {
      id: "staking-global-adoption",
      category: "Institutional",
      title: "Institutional Staking: A Catalyst for Global Crypto Adoption",
      excerpt:
        "Big names like BlackRock, Deutsche Bank, Fidelity, and Schwab have recently surged into the world of ETFs related to cryptocurrencies.",
      readTime: "5 min read",
      date: "Oct 20, 2023",
      href: "https://medium.com/@Dexponent/institutional-staking-a-catalyst-for-global-crypto-adoption-73468c4a562a",
    },
    {
      id: "understanding-slippage",
      category: "Institutional",
      title: "Understanding Slippage: Causes and Factors Influencing Slippage During Volatile Markets",
      excerpt:
        "Slippage is a phenomenon that occurs when there is a discrepancy between the expected price of an asset and the actual execution price of a trade.",
      readTime: "5 min read",
      date: "Oct 12, 2023",
      href: "https://medium.com/@Dexponent/understanding-slippage-causes-and-factors-influencing-slippages-during-volatile-markets-63f55ad7199c",
    },
    {
      id: "transaction-splitting",
      category: "Institutional",
      title: "Maximizing Efficiency: The Benefits of Transaction Splitting in DEXes",
      excerpt:
        "Decentralized exchanges (DEXes) have become increasingly popular in recent years due to their unique advantages over centralized exchanges, such as non-custodial trading.",
      readTime: "5 min read",
      date: "Oct 12, 2023",
      href: "https://medium.com/@Dexponent/maximizing-efficiency-the-benefits-of-transaction-splitting-in-dexes-5daf88e2bc5a",
    },
    {
      id: "dvt-ssv-grant",
      category: "Institutional",
      title: "Dexponent introduces DVT for its Institutional Partners",
      excerpt:
        "We are thrilled to announce that Dexponent has received a grant from the SSV Network's Grants Committee (DAO) to integrate SSV's Distributed Validator Technology.",
      readTime: "5 min read",
      date: "Oct 12, 2023",
      href: "https://medium.com/@Dexponent/defi-evolution-innovation-and-the-future-of-finance-7b424623ff49",
    },
  ] as PressPost[],
};

// ============================================================================
// DTF TYPES SHOWCASE (Beta page; was part of the removed /dtf-guide page)
// ============================================================================
export const DTF_TYPES_SHOWCASE = {
  eyebrow: "DTF types",
  heading: "Index, Spot and Perpetual.",
  items: STRATEGY_TYPES,
  // Figma "dtf types" (323:48): short name for the pinned list (the last one reads "and …"),
  // short eyebrow and accent per type.
  meta: {
    index: { tab: "Index", eyebrow: "Diversified baskets", accent: "#34dfa0", check: "/images/dtf-types/check-index.svg" },
    spot: { tab: "Spot", eyebrow: "Managed token positions", accent: "#c9a5ff", check: "/images/dtf-types/check-spot.svg" },
    perpetual: { tab: "Perpetual", eyebrow: "Leveraged or hedged", accent: "#3bd9e8", check: "/images/dtf-types/check-perp.svg" },
  } as Record<string, { tab: string; eyebrow: string; accent: string; check: string }>,
  // Optional card images (4:3, e.g. 1200×900) in public/images/dtf-types/. Empty = the live WebGL graphic (DtfTypeScene).
  images: { index: "", spot: "", perpetual: "" } as Record<string, string>,
};

// ============================================================================
// BRAND COLORS & GRADIENTS
// ============================================================================
export const BRAND_COLORS = {
  primary: "from-emerald-400 to-teal-500", // Main accent gradient, matches logo mark
  dark: "#05060A", // Near-black base
  surface: "rgba(15, 23, 42, 0.8)", // Glassmorphism surface
  border: "rgba(148, 163, 184, 0.1)", // Subtle border
};

// ============================================================================
// STRATEGY MARKETPLACE (Trending section header copy)
// ============================================================================
export const STRATEGY_MARKETPLACE = {
  eyebrow: "DTF Strategies",
  heading: "Automated Alpha Strategies",
  description:
    "Index baskets, perpetual vaults and rebalancing strategies run by independent managers. Compare return, risk and track record before you deposit.",
  // Totals and rows are live (lib/dtf-api.ts).
};

// ============================================================================
// API ENDPOINTS (replace with live URLs)
// ============================================================================
export const API_ENDPOINTS = {
  stats: "/api/stats", // returns { activeDTFs, managers, tvl, avgApy }
  strategies: "/api/strategies", // returns array of strategies
  liveUpdates: "wss://api.dexponent.com/live", // WebSocket for real-time data
};

// ============================================================================
// MISC CONFIGURATION
// ============================================================================
export const CONFIG = {
  webglPixelRatioMax: 2,
  enableWebGL: true, // set to false to use gradient fallback
  enableParticles: true,
  enableSmoothScroll: true,
  enableReducedMotion: true, // respect prefers-reduced-motion
  lazyLoadThreshold: "200px",
};

// ============================================================================
// ABOUT (/about)
// Product copy is reused from the homepage; company facts (presence, entity) come from
// the archived dexponent.com About and Terms pages.
// ============================================================================
export const ABOUT = {
  hero: {
    eyebrow: "About us",
    titleLines: ["Onchain funds", "for everyone."],
    // second line starts at "Perpetual DTFs" (PageHero breaks array items from sm up)
    lead: [SITE.tagline + ". Index, Spot and", "Perpetual DTFs, live in beta on Base."],
    ctas: {
      primary: { text: "Launch DTF", href: LINKS.APP.dashboard },
      secondary: { text: "Explore DTFs", href: LINKS.APP.explore },
    },
  },
  mission: {
    eyebrow: "What we're building",
    heading: ["Investing that is", "open by default."],
    body: INTRO_STATEMENT.body,
  },
  pillars: [
    {
      title: "Transparent",
      body: "Every allocation, trade and withdrawal is recorded on the blockchain and visible to all.",
    },
    {
      title: "Non-custodial",
      body: "The protocol is non-custodial: you hold your private keys, and Dexponent never holds user funds.",
    },
    {
      title: "Audited",
      body: "Our smart contracts are audited by Hacken, and all trades and holdings are on the blockchain.",
      link: { text: "Audit report", href: LINKS.DOCS.audit },
    },
  ],
  presence: {
    eyebrow: "Our presence",
    heading: "A global team.",
    body: "Dexponent operates across the USA, UAE, UK, India, Singapore and Japan.",
    // Order matters: it is the region index baked into src/content/world-dots.json and the
    // order the map's arcs connect the offices in.
    offices: [
      { name: "USA", flag: "/images/flags/us.svg", city: "New York", lon: -74, lat: 40.7 },
      { name: "UK", flag: "/images/flags/gb.svg", city: "London", lon: -0.1, lat: 51.5 },
      { name: "UAE", flag: "/images/flags/ae.svg", city: "Dubai", lon: 55.3, lat: 25.2 },
      { name: "India", flag: "/images/flags/in.svg", city: "Bengaluru", lon: 77.6, lat: 12.97 },
      { name: "Singapore", flag: "/images/flags/sg.svg", city: "Singapore", lon: 103.8, lat: 1.35 },
      { name: "Japan", flag: "/images/flags/jp.svg", city: "Tokyo", lon: 139.7, lat: 35.7 },
    ],
  },
  company: {
    eyebrow: "Company",
    name: "Dexponent Inc.",
    // Figma 337:486: incorporation line, then the registered office (label + two lines)
    lines: [
      "Incorporated in the British Virgin Islands, Company Number 2122012.",
      {
        // PLACEHOLDER: dummy Singapore address, replace with the real one before launch.
        label: "Registered office:",
        lines: ["Level 12, 1 Sample Street,", "Singapore 000001."],
      },
    ] as const,
  },
};

// ============================================================================
// CONTACT (/contact)
// Channel descriptions follow the archived dexponent.com Contact page.
// ============================================================================
export const CONTACT = {
  hero: {
    eyebrow: "Contact us",
    titleLines: ["Talk to", "Dexponent."],
    lead: "Questions about DTFs, launching a strategy or a partnership? Reach the team directly or join the community.",
    ctas: {
      primary: { text: "Email support", href: "mailto:support@dexponent.com" },
      secondary: { text: "Join Discord", href: "https://discord.com/invite/yermEKz6rc" },
    },
  },
  email: {
    eyebrow: "Email",
    items: [
      { title: "Support", body: "Help with the app, your positions or these terms.", address: "support@dexponent.com" },
      { title: "General & partnerships", body: "Press, partnerships and everything else.", address: SITE.brandEmail },
    ],
  },
  community: {
    eyebrow: "Community",
    heading: "Join the conversation.",
    headingLines: ["Join the conversation."],
    aside: "Talk to LPs, managers and the team on Telegram and Discord, or follow along on X, LinkedIn and Reddit for the latest posts and news.",
    lead: "Join us to stay updated with the latest posts and news.",
    channels: [
      { label: "Discord", body: "Dedicated support and community engagement.", action: "Join" },
      { label: "Telegram", body: "Timely updates and community insights.", action: "Join" },
      { label: "X", body: "Our latest announcements.", action: "Follow" },
      { label: "LinkedIn", body: "Company news and announcements.", action: "Follow" },
      { label: "Reddit", body: "Discussion and questions from the community.", action: "Join" },
    ],
  },
  help: {
    eyebrow: "Self-serve",
    heading: "Looking for answers?",
    headingLines: ["Looking for answers?"],
    aside: "Most questions are already answered in our guides. Start here before you write in.",
    links: [
      { label: "Beta guide", body: "What's live, what's not, and how to start.", href: LINKS.SITE.beta },
      { label: "Protocol", body: "How DTFs, vaults and roles fit together.", href: "/protocol" },
    ],
  },
};

// ============================================================================
// LEGAL PAGES (/terms, /privacy, /risk) — text in src/content/legal/*.json, taken
// verbatim from the archived dexponent.com pages.
// ============================================================================
export const LEGAL_NAV = [
  { label: "Terms of Use", href: LINKS.SITE.terms },
  { label: "Privacy Policy", href: LINKS.SITE.privacy },
  { label: "Risk Disclosure", href: LINKS.SITE.risk },
];
