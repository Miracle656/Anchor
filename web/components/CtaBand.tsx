import StepEdge from "./StepEdge";

export default function CtaBand() {
  return (
    <section className="band">
      {/* fill cut-outs with the page color above (= --black) */}
      <StepEdge fill="#141414" />
      <div className="wrap">
        <span className="label accent">Build on Anchor</span>
        <h2>The sBTC liquidity layer.</h2>
        <p>Settle like Bitcoin. Trade like an exchange.</p>
        <div className="cta-row">
          <a className="btn btn-primary" href="/app">Launch app</a>
          <a className="btn btn-ghost" href="#flow">Read the architecture</a>
        </div>
      </div>
    </section>
  );
}
