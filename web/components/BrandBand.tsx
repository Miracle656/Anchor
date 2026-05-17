import SbtcMark from "./SbtcMark";

export default function BrandBand() {
  return (
    <>
      <div className="wrap">
        <div className="strip">
          <div className="stat">
            <div className="v">≈ 5s</div>
            <div className="label">Settlement, Bitcoin-anchored</div>
          </div>
          <div className="stat">
            <div className="v p">Non-custodial</div>
            <div className="label">You sign. No one holds funds</div>
          </div>
          <div className="stat">
            <div className="v o">1 backend</div>
            <div className="label">Orderbook + RFQ, one vault</div>
          </div>
        </div>
      </div>

      <div className="wrap">
        <div className="assets-band">
          <div className="asset-item">
            <SbtcMark className="ic" />
            <div className="meta">
              <div className="k">The asset</div>
              <div className="v">sBTC</div>
            </div>
          </div>
          <div className="asset-sep" />
          <div className="asset-item">
            <div className="meta"><div className="k">Built &amp; settled on</div></div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="stx" src="/assets/stacks-logo.svg" alt="Stacks" />
          </div>
        </div>
      </div>
    </>
  );
}
