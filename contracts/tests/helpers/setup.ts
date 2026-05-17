import { initSimnet } from "@hirosystems/clarinet-sdk";

export async function setupTestEnv() {
  const simnet = await initSimnet();
  const accounts = simnet.getAccounts();
  return {
    simnet,
    deployer: accounts.get("deployer")!,
    w1: accounts.get("wallet_1")!,
    w2: accounts.get("wallet_2")!,
  };
}
