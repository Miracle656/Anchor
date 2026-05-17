"use client";

import { useWallet } from "./WalletProvider";
import { shorten } from "@/lib/network";

export default function WalletButton() {
  const { address, connect, disconnect } = useWallet();
  if (!address) {
    return (
      <button className="btn btn-primary" onClick={connect}>
        Connect wallet
      </button>
    );
  }
  return (
    <button className="btn btn-ghost" onClick={disconnect} title="Click to disconnect">
      {shorten(address)}
    </button>
  );
}
