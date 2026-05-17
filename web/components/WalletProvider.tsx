"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

interface WalletState {
  address: string | null;
  connect: () => void;
  disconnect: () => void;
}

const Ctx = createContext<WalletState | undefined>(undefined);

const STORAGE_KEY = "@stacks/connect";

// @stacks/connect v8 persists addresses as hex-encoded JSON in localStorage.
function readPersisted(): string | null {
  try {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const hexToStr = (hex: string) =>
      new TextDecoder().decode(
        new Uint8Array(hex.match(/.{1,2}/g)!.map((b) => parseInt(b, 16)))
      );
    const data = JSON.parse(hexToStr(raw));
    const stx = data?.addresses?.stx?.[0]?.address;
    return typeof stx === "string" ? stx : null;
  } catch {
    return null;
  }
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);

  useEffect(() => {
    setAddress(readPersisted());
  }, []);

  const connect = useCallback(async () => {
    try {
      const mod = await import("@stacks/connect");
      const connectFn = (mod as any).connect ?? (mod as any).default?.connect;
      if (typeof connectFn !== "function") {
        alert("Could not initialize Stacks wallet. Install Leather or Xverse.");
        return;
      }
      const result = await connectFn({
        appDetails: {
          name: "Anchor",
          icon: typeof window !== "undefined" ? window.location.origin + "/assets/sbtc-mark.svg" : "",
        },
      });
      const addr =
        result?.addresses?.stx?.[0]?.address ||
        result?.addresses?.[0]?.address ||
        readPersisted();
      if (addr) setAddress(addr);
    } catch (err) {
      console.warn("[anchor] wallet connect cancelled:", err);
    }
  }, []);

  const disconnect = useCallback(async () => {
    try {
      const mod = await import("@stacks/connect");
      const disconnectFn = (mod as any).disconnect ?? (mod as any).clearLocalStorage;
      if (typeof disconnectFn === "function") disconnectFn();
    } catch {
      /* ignore */
    }
    setAddress(null);
  }, []);

  return <Ctx.Provider value={{ address, connect, disconnect }}>{children}</Ctx.Provider>;
}

export function useWallet() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useWallet must be inside <WalletProvider>");
  return ctx;
}
