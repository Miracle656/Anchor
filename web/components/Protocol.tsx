export default function Protocol() {
  return (
    <section className="block" id="layer">
      <div className="wrap">
        <div className="sec-head">
          <span className="label accent">The protocol</span>
          <h2>Three layers. One settlement core.</h2>
          <p>
            A central limit order book and a quote-driven RFQ mesh are just two
            sources of order flow. They settle into the same shared vault — so
            liquidity is never fragmented across products.
          </p>
        </div>
        <div className="grid-3">
          <div className="card">
            <div className="n">01 / Order flow</div>
            <h3>Hybrid orderbook</h3>
            <p>
              Off-chain matching engine keeps a continuous book from user-signed
              limit orders, then batches fills on-chain. CLOB UX without paying
              for an on-chain matching engine.
            </p>
            <span className="tag">dYdX v4 · Layer-Akira pattern</span>
          </div>
          <div className="card o">
            <div className="n">02 / Order flow</div>
            <h3>RFQ &amp; intents</h3>
            <p>
              Users broadcast an intent; market makers compete and return signed
              firm quotes. Best price settles atomically. No resting book, no
              cold-start — ideal for the long tail.
            </p>
            <span className="tag">The MVP wedge — net-new on Stacks</span>
          </div>
          <div className="card">
            <div className="n">03 / Settlement</div>
            <h3>Shared liquidity vault</h3>
            <p>
              One non-custodial vault holds balances for many pools and protocols.
              Verifies signatures, nonces and signed limit prices, then settles
              atomically. Flash-borrow built in.
            </p>
            <span className="tag">The BalanceManager primitive</span>
          </div>
        </div>
      </div>
    </section>
  );
}
