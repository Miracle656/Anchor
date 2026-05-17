export default function Builders() {
  return (
    <section className="block" id="backend">
      <div className="wrap backend">
        <div>
          <span className="label accent">For builders</span>
          <h2>A liquidity backend, not another front-end.</h2>
          <p>
            Lending markets, launchpads and structured products don&apos;t need to
            bootstrap their own liquidity. They route through one shared vault,
            settle through one verified path, and tap flash-borrow atomically.
          </p>
          <p>
            $545M of sBTC sits idle on Stacks. Anchor is the rail that puts it to
            work — composable, non-custodial, Bitcoin-final.
          </p>
        </div>
        <div className="integrations">
          <span className="chip">Lending <span className="d">// route + liquidate</span></span>
          <span className="chip">Launchpads <span className="d">// graduate to depth</span></span>
          <span className="chip">Vaults <span className="d">// inventory + spread</span></span>
          <span className="chip">Aggregators <span className="d">// firm RFQ quotes</span></span>
          <span className="chip">Market makers <span className="d">// park &amp; quote</span></span>
        </div>
      </div>
    </section>
  );
}
