# Anchor

**The sBTC liquidity layer.** Trade like an exchange. Settle on Bitcoin.

Anchor is a non-custodial liquidity and settlement layer for sBTC on Stacks.
Orders match off-chain at exchange speed; every fill settles on-chain in
Clarity with Bitcoin-grade finality, all through one shared vault that other
protocols can build on.

## Architecture

| Layer | Component | What it does |
|---|---|---|
| Settlement | `vault.clar` | Non-custodial balance manager — per-`(account, token)` balances; user-controlled deposit/withdraw; Settlement-only `internal-transfer`. |
| Settlement | `settlement.clar` *(WIP)* | Verifies signed fills (`secp256k1-verify`, nonce, expiry, signed-limit-price) and settles via vault. |
| Order flow | Off-chain matcher *(WIP)* | Continuous CLOB matching engine, batches fills on-chain. |
| Order flow | RFQ / intents *(WIP)* | Market-makers quote signed firm prices; best price settles atomically. |

## Monorepo layout

```
anchor/
├─ contracts/    Clarinet project (Clarity 4.0, epoch 3.0)
│  ├─ contracts/
│  │  ├─ sip-010-trait.clar
│  │  ├─ mock-sbtc.clar
│  │  └─ vault.clar
│  └─ tests/             vitest + @hirosystems/clarinet-sdk
└─ web/         Next.js 14 (App Router, TS, Tailwind)
   ├─ app/      app router (/, /app)
   ├─ components/
   ├─ lib/      network + on-chain helpers
   └─ public/assets/
```

## Quickstart

### Contracts

```bash
cd contracts
npm install
npm test                     # vitest — runs simnet, executes all unit tests
```

### Frontend

```bash
cd web
npm install
npm run dev                  # http://localhost:3000
```

To wire the UI to a deployed instance, create `web/.env.local`:

```env
NEXT_PUBLIC_NETWORK=testnet
NEXT_PUBLIC_CONTRACT_ADDRESS=ST...   # your deployer principal
NEXT_PUBLIC_HIRO_API=https://api.testnet.hiro.so
```

### Deploy contracts to testnet

```bash
cd contracts
clarinet deployments generate --testnet --medium-cost
clarinet deployments apply --testnet
```

(Fund the deployer with testnet STX from the Hiro faucet first.)

## Project status

- ✅ `vault.clar` + tests (8/8 passing)
- ✅ Landing page + animated "How it works" canvas
- ✅ `/app` dashboard — connect wallet, faucet, deposit, withdraw
- ⏳ `settlement.clar` — signed-fill verification
- ⏳ Off-chain matcher reference implementation
- ⏳ `/trade` page — sign intent → solver competition → atomic settle

## Brand

Built on the official [Stacks brand](https://stacks.foundation/) — DM Sans / DM
Mono fallback for Matter, Regular weight only (no bold), sand/black/purple
with Bitcoin-orange as the finality accent.

## License

TBD.
