/**
 * Anchor on-chain helpers.
 * Reads via Hiro API; writes via @stacks/connect's openContractCall.
 */
"use client";

import {
  Cl,
  cvToValue,
  fetchCallReadOnlyFunction,
  PostConditionMode,
} from "@stacks/transactions";
import { CONTRACT_ADDRESS, SBTC_NAME, VAULT_NAME, network } from "./network";

const SBTC_TOKEN_ARG = () => Cl.contractPrincipal(CONTRACT_ADDRESS, SBTC_NAME);

/** Returns the user's deposited sBTC balance inside the vault (uint, sats). */
export async function getVaultBalance(user: string): Promise<bigint> {
  const res = await fetchCallReadOnlyFunction({
    contractAddress: CONTRACT_ADDRESS,
    contractName: VAULT_NAME,
    functionName: "get-balance",
    functionArgs: [Cl.standardPrincipal(user), SBTC_TOKEN_ARG()],
    network,
    senderAddress: user,
  });
  const v: any = cvToValue(res);
  return BigInt(typeof v === "bigint" ? v : v?.value ?? v ?? 0);
}

/** Returns the user's on-chain sBTC token balance (response uint uint). */
export async function getSbtcBalance(user: string): Promise<bigint> {
  const res = await fetchCallReadOnlyFunction({
    contractAddress: CONTRACT_ADDRESS,
    contractName: SBTC_NAME,
    functionName: "get-balance",
    functionArgs: [Cl.standardPrincipal(user)],
    network,
    senderAddress: user,
  });
  const v: any = cvToValue(res);
  // (response uint uint) → unwrap .value
  const raw = v?.value ?? v;
  return BigInt(typeof raw === "bigint" ? raw : raw?.value ?? raw ?? 0);
}

async function call(opts: {
  contractName: string;
  functionName: string;
  functionArgs: any[];
  onFinish?: (data: any) => void;
}) {
  const mod = await import("@stacks/connect");
  const openContractCall = (mod as any).openContractCall ?? (mod as any).default?.openContractCall;
  if (typeof openContractCall !== "function") {
    alert("Stacks wallet not available — install Leather or Xverse.");
    return;
  }
  return openContractCall({
    network,
    contractAddress: CONTRACT_ADDRESS,
    contractName: opts.contractName,
    functionName: opts.functionName,
    functionArgs: opts.functionArgs,
    // Permissive for testnet MVP. Production: derive strict post-conditions.
    postConditionMode: PostConditionMode.Allow,
    onFinish: opts.onFinish,
  });
}

export function deposit(amountSats: bigint, onFinish?: (d: any) => void) {
  return call({
    contractName: VAULT_NAME,
    functionName: "deposit",
    functionArgs: [SBTC_TOKEN_ARG(), Cl.uint(amountSats.toString())],
    onFinish,
  });
}

export function withdraw(amountSats: bigint, onFinish?: (d: any) => void) {
  return call({
    contractName: VAULT_NAME,
    functionName: "withdraw",
    functionArgs: [SBTC_TOKEN_ARG(), Cl.uint(amountSats.toString())],
    onFinish,
  });
}

export function faucetMint(toUser: string, amountSats: bigint, onFinish?: (d: any) => void) {
  return call({
    contractName: SBTC_NAME,
    functionName: "mint",
    functionArgs: [Cl.uint(amountSats.toString()), Cl.standardPrincipal(toUser)],
    onFinish,
  });
}

/** sBTC uses 8 decimals. Convert sats → human BTC string. */
export function fmtSbtc(sats: bigint): string {
  const n = Number(sats) / 1e8;
  return n.toLocaleString(undefined, { maximumFractionDigits: 8 });
}

export function toSats(human: string): bigint {
  const n = parseFloat(human);
  if (!isFinite(n) || n <= 0) return 0n;
  return BigInt(Math.floor(n * 1e8));
}
