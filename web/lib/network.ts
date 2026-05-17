/**
 * Network + deployed-contract config.
 *
 * Override via .env.local:
 *   NEXT_PUBLIC_NETWORK=testnet|mainnet|devnet
 *   NEXT_PUBLIC_CONTRACT_ADDRESS=ST...      (deployer address)
 *   NEXT_PUBLIC_HIRO_API=https://api.testnet.hiro.so
 */
import { STACKS_DEVNET, STACKS_MAINNET, STACKS_TESTNET } from "@stacks/network";

export type NetName = "mainnet" | "testnet" | "devnet";
export const NETWORK_NAME: NetName =
  (process.env.NEXT_PUBLIC_NETWORK as NetName) || "testnet";

export const network =
  NETWORK_NAME === "mainnet"
    ? STACKS_MAINNET
    : NETWORK_NAME === "devnet"
    ? STACKS_DEVNET
    : STACKS_TESTNET;

// Deployer address; once you've run `clarinet deployments apply --testnet`,
// replace with your deployer principal in .env.local.
export const CONTRACT_ADDRESS =
  process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ||
  "ST000000000000000000002AMW42H"; // placeholder — replace after deploy

export const VAULT_NAME = "vault";
export const SBTC_NAME = "mock-sbtc";

export const HIRO_API =
  process.env.NEXT_PUBLIC_HIRO_API ||
  (NETWORK_NAME === "mainnet"
    ? "https://api.hiro.so"
    : "https://api.testnet.hiro.so");

export const isConfigured =
  CONTRACT_ADDRESS !== "ST000000000000000000002AMW42H";

export function shorten(addr: string, n = 5) {
  return addr ? `${addr.slice(0, n)}…${addr.slice(-n)}` : "";
}
