import SbtcMark from "./SbtcMark";

export default function Hero() {
  return (
    <header className="hero">
      <div className="wrap">
        <div className="hero-tag">
          <SbtcMark className="sbtc-ic" />
          <span className="label orange">sBTC liquidity layer · Bitcoin finality</span>
        </div>
        <h1>
          Trade at exchange&nbsp;speed.<br />
          Settle on <span className="o">Bitcoin</span>.
        </h1>
        <p className="lede">
          Anchor is a non-custodial liquidity and settlement layer for sBTC on Stacks.
          Orders match off-chain at exchange speed; every fill settles on-chain in
          Clarity with Bitcoin-grade finality. One liquidity backend the whole
          ecosystem can build on.
        </p>
        <div className="cta-row">
          <a className="btn btn-primary" href="/app">Launch app</a>
          <a className="btn btn-ghost" href="#flow">See how it works</a>
        </div>
      </div>
    </header>
  );
}
