import SbtcMark from "./SbtcMark";
import StepEdge from "./StepEdge";

export default function Footer() {
  return (
    <footer>
      {/* fill cut-outs with the CTA band color above */}
      <StepEdge fill="#1C1C1C" />
      <div className="wrap foot-row">
        <div className="brand" style={{ fontSize: "1.05rem" }}>
          <span className="mark" /> Anchor
        </div>
        <div className="foot-links">
          <a href="#layer">Protocol</a>
          <a href="#flow">How it works</a>
          <a href="#">Docs</a>
          <a href="#">GitHub</a>
        </div>
        <div className="built">
          <span>Built on</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/stacks-logo.svg" alt="Stacks" />
          <span>· Settled on Bitcoin</span>
          <SbtcMark className="sbtc-ic" />
        </div>
      </div>
    </footer>
  );
}
