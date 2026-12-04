import { getLiveStrategies } from "../../lib/dtf-api";
import StrategyMarketplace from "./StrategyTable";

// Server wrapper: fetches the live DTFs (cached, see lib/dtf-api.ts) and hands the client
// section only the fields it renders.
export default async function StrategySection() {
  const { strategies, stats } = await getLiveStrategies(5);
  return <StrategyMarketplace strategies={strategies} stats={stats} />;
}
