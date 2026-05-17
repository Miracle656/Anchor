import { describe, it, expect, beforeEach } from "vitest";
import { Cl, cvToString } from "@stacks/transactions";
import { setupTestEnv } from "./helpers/setup";

const SBTC_TOKEN = "mock-sbtc";
const VAULT = "vault";

describe("vault", () => {
  let simnet: any;
  let deployer: string, w1: string, w2: string;

  beforeEach(async () => {
    ({ simnet, deployer, w1, w2 } = await setupTestEnv());
    // Mint 10 sBTC (1e9 sats) to test users via the public faucet
    simnet.callPublicFn(SBTC_TOKEN, "mint", [Cl.uint(1_000_000_000), Cl.standardPrincipal(w1)], deployer);
    simnet.callPublicFn(SBTC_TOKEN, "mint", [Cl.uint(1_000_000_000), Cl.standardPrincipal(w2)], deployer);
  });

  const tokArg = () => Cl.contractPrincipal(deployer, SBTC_TOKEN);
  const tokRead = () => Cl.contractPrincipal(deployer, SBTC_TOKEN);

  describe("deposit / withdraw", () => {
    it("deposits sBTC and credits vault balance", () => {
      const res = simnet.callPublicFn(VAULT, "deposit", [tokArg(), Cl.uint(100_000)], w1);
      expect(cvToString(res.result)).toBe("(ok u100000)");

      const bal = simnet.callReadOnlyFn(
        VAULT, "get-balance",
        [Cl.standardPrincipal(w1), tokRead()],
        deployer
      );
      expect(cvToString(bal.result)).toBe("u100000");

      const total = simnet.callReadOnlyFn(VAULT, "get-total-for", [tokRead()], deployer);
      expect(cvToString(total.result)).toBe("u100000");

      // on-chain sBTC held by vault contract == 100_000
      const vaultBal = simnet.callReadOnlyFn(
        SBTC_TOKEN, "get-balance",
        [Cl.contractPrincipal(deployer, VAULT)],
        deployer
      );
      expect(cvToString(vaultBal.result)).toBe("(ok u100000)");
    });

    it("withdraws back to the user", () => {
      simnet.callPublicFn(VAULT, "deposit", [tokArg(), Cl.uint(100_000)], w1);
      const w = simnet.callPublicFn(VAULT, "withdraw", [tokArg(), Cl.uint(40_000)], w1);
      expect(cvToString(w.result)).toBe("(ok u40000)");

      const bal = simnet.callReadOnlyFn(
        VAULT, "get-balance",
        [Cl.standardPrincipal(w1), tokRead()],
        deployer
      );
      expect(cvToString(bal.result)).toBe("u60000");
    });

    it("rejects zero-amount deposits and withdrawals", () => {
      const d = simnet.callPublicFn(VAULT, "deposit", [tokArg(), Cl.uint(0)], w1);
      expect(cvToString(d.result)).toBe("(err u1002)");
      const w = simnet.callPublicFn(VAULT, "withdraw", [tokArg(), Cl.uint(0)], w1);
      expect(cvToString(w.result)).toBe("(err u1002)");
    });

    it("rejects withdrawal exceeding internal balance", () => {
      simnet.callPublicFn(VAULT, "deposit", [tokArg(), Cl.uint(100_000)], w1);
      const w = simnet.callPublicFn(VAULT, "withdraw", [tokArg(), Cl.uint(100_001)], w1);
      expect(cvToString(w.result)).toBe("(err u1001)");
    });

    it("keeps balances isolated per user", () => {
      simnet.callPublicFn(VAULT, "deposit", [tokArg(), Cl.uint(50_000)], w1);
      simnet.callPublicFn(VAULT, "deposit", [tokArg(), Cl.uint(70_000)], w2);

      const b1 = simnet.callReadOnlyFn(VAULT, "get-balance", [Cl.standardPrincipal(w1), tokRead()], deployer);
      const b2 = simnet.callReadOnlyFn(VAULT, "get-balance", [Cl.standardPrincipal(w2), tokRead()], deployer);
      expect(cvToString(b1.result)).toBe("u50000");
      expect(cvToString(b2.result)).toBe("u70000");

      const cross = simnet.callPublicFn(VAULT, "withdraw", [tokArg(), Cl.uint(60_000)], w1);
      expect(cvToString(cross.result)).toBe("(err u1001)");
    });
  });

  describe("internal-transfer (Settlement-only)", () => {
    it("rejects calls from non-Settlement principals", () => {
      simnet.callPublicFn(VAULT, "deposit", [tokArg(), Cl.uint(100_000)], w1);
      // settlement defaults to deployer at deploy; w2 is unauthorized
      const r = simnet.callPublicFn(
        VAULT, "internal-transfer",
        [tokRead(), Cl.standardPrincipal(w1), Cl.standardPrincipal(w2), Cl.uint(10_000)],
        w2
      );
      expect(cvToString(r.result)).toBe("(err u1000)");
    });

    it("allows Settlement to atomically move balances without changing total-assets", () => {
      simnet.callPublicFn(VAULT, "deposit", [tokArg(), Cl.uint(100_000)], w1);
      const r = simnet.callPublicFn(
        VAULT, "internal-transfer",
        [tokRead(), Cl.standardPrincipal(w1), Cl.standardPrincipal(w2), Cl.uint(30_000)],
        deployer
      );
      expect(cvToString(r.result)).toBe("(ok true)");

      const b1 = simnet.callReadOnlyFn(VAULT, "get-balance", [Cl.standardPrincipal(w1), tokRead()], deployer);
      const b2 = simnet.callReadOnlyFn(VAULT, "get-balance", [Cl.standardPrincipal(w2), tokRead()], deployer);
      const total = simnet.callReadOnlyFn(VAULT, "get-total-for", [tokRead()], deployer);

      expect(cvToString(b1.result)).toBe("u70000");
      expect(cvToString(b2.result)).toBe("u30000");
      // total unchanged — internal-transfer is redistribution, not flow in/out
      expect(cvToString(total.result)).toBe("u100000");
    });
  });

  describe("admin", () => {
    it("only owner can change the Settlement contract", () => {
      const attack = simnet.callPublicFn(VAULT, "set-settlement", [Cl.standardPrincipal(w2)], w1);
      expect(cvToString(attack.result)).toBe("(err u1000)");

      const ok = simnet.callPublicFn(VAULT, "set-settlement", [Cl.standardPrincipal(w2)], deployer);
      expect(cvToString(ok.result)).toBe("(ok true)");
    });
  });
});
