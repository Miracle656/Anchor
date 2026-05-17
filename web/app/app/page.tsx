"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useWallet } from "@/components/WalletProvider";
import SbtcMark from "@/components/SbtcMark";
import {
  deposit,
  withdraw,
  faucetMint,
  getVaultBalance,
  getSbtcBalance,
  fmtSbtc,
  toSats,
} from "@/lib/anchor";
import { CONTRACT_ADDRESS, NETWORK_NAME, isConfigured, shorten } from "@/lib/network";

export default function AppPage() {
  const { address, connect } = useWallet();
  const [vaultBal, setVaultBal] = useState<bigint | null>(null);
  const [walletBal, setWalletBal] = useState<bigint | null>(null);
  const [busy, setBusy] = useState(false);
  const [depAmt, setDepAmt] = useState("");
  const [wdAmt, setWdAmt] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!address || !isConfigured) return;
    try {
      const [v, w] = await Promise.all([getVaultBalance(address), getSbtcBalance(address)]);
      setVaultBal(v);
      setWalletBal(w);
      setErr(null);
    } catch (e: any) {
      setErr(e?.message ?? "Failed to read balances.");
    }
  }, [address]);

  useEffect(() => { refresh(); }, [refresh]);

  const onDeposit = async () => {
    const sats = toSats(depAmt);
    if (sats === 0n) return;
    setBusy(true);
    await deposit(sats, () => { setDepAmt(""); setBusy(false); setTimeout(refresh, 4000); });
  };
  const onWithdraw = async () => {
    const sats = toSats(wdAmt);
    if (sats === 0n) return;
    setBusy(true);
    await withdraw(sats, () => { setWdAmt(""); setBusy(false); setTimeout(refresh, 4000); });
  };
  const onFaucet = async () => {
    if (!address) return;
    setBusy(true);
    await faucetMint(address, 100_000_000n, () => { setBusy(false); setTimeout(refresh, 4000); });
  };

  return (
    <main className="app">
      <div className="wrap">
        <span className="label accent">Vault</span>
        <h1 className="app-h1">Deposit, hold &amp; withdraw sBTC.</h1>
        <p className="app-sub">
          Anchor's non-custodial vault. You sign every transaction; the protocol never
          has authority to move your balance except through Settlement-verified fills.
        </p>

        {!isConfigured && (
          <div className="notice">
            <strong>Contracts not yet deployed.</strong> Set <code>NEXT_PUBLIC_CONTRACT_ADDRESS</code> in
            <code> web/.env.local</code> after running <code>clarinet deployments apply --testnet</code>.
            Currently pointing at <code>{CONTRACT_ADDRESS}</code> on <code>{NETWORK_NAME}</code>.
          </div>
        )}

        {!address ? (
          <div className="panel center">
            <p>Connect a Stacks wallet (Leather or Xverse) to continue.</p>
            <button className="btn btn-primary" onClick={connect} style={{ marginTop: 18 }}>
              Connect wallet
            </button>
          </div>
        ) : (
          <div className="grid-2">
            {/* Balances */}
            <div className="panel">
              <div className="panel-head">
                <span className="label">Your balances</span>
                <span className="addr">{shorten(address)}</span>
              </div>
              <div className="bal-row">
                <div className="bal-label">
                  <SbtcMark className="sbtc-ic" />
                  <span>Vault</span>
                </div>
                <div className="bal-val">{vaultBal === null ? "—" : fmtSbtc(vaultBal)} <em>sBTC</em></div>
              </div>
              <div className="bal-row">
                <div className="bal-label"><span>Wallet</span></div>
                <div className="bal-val muted">{walletBal === null ? "—" : fmtSbtc(walletBal)} <em>sBTC</em></div>
              </div>
              <button className="btn btn-ghost faucet" disabled={busy} onClick={onFaucet}>
                Faucet · mint 1.00 sBTC
              </button>
              {err && <p className="err">{err}</p>}
            </div>

            {/* Deposit / Withdraw */}
            <div className="panel">
              <div className="panel-head"><span className="label accent">Deposit</span></div>
              <div className="input-row">
                <input
                  className="amt"
                  type="number"
                  inputMode="decimal"
                  step="0.00000001"
                  placeholder="0.00"
                  value={depAmt}
                  onChange={(e) => setDepAmt(e.target.value)}
                />
                <span className="suf">sBTC</span>
              </div>
              <button className="btn btn-primary full" disabled={busy || !depAmt} onClick={onDeposit}>
                Deposit
              </button>

              <div className="divider" />

              <div className="panel-head"><span className="label">Withdraw</span></div>
              <div className="input-row">
                <input
                  className="amt"
                  type="number"
                  inputMode="decimal"
                  step="0.00000001"
                  placeholder="0.00"
                  value={wdAmt}
                  onChange={(e) => setWdAmt(e.target.value)}
                />
                <span className="suf">sBTC</span>
              </div>
              <button className="btn btn-ghost full" disabled={busy || !wdAmt} onClick={onWithdraw}>
                Withdraw
              </button>
            </div>
          </div>
        )}

        <p className="back-link">
          <Link href="/">← Back to home</Link>
        </p>
      </div>
    </main>
  );
}
