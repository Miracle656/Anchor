"use client";

import { useEffect, useRef } from "react";
import { SBTC_PATH } from "@/lib/sbtc";

export default function HowItWorks() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !countRef.current) return;
    const cv: HTMLCanvasElement = canvasRef.current;
    const countEl: HTMLSpanElement = countRef.current;
    const ctxMaybe = cv.getContext("2d");
    if (!ctxMaybe) return;
    const ctx: CanvasRenderingContext2D = ctxMaybe;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const C = {
      purple: "#765BFF", mid: "#9985FF", light: "#BBADFF", orange: "#FD9D41",
      black: "#141414", sand: "#F3F2F0", s400: "#B7B4B0", s500: "#95918C",
      s600: "#7B7775", s800: "#484747",
    };
    const SBTC = new Path2D(SBTC_PATH);

    let W = 0, H = 0, raf = 0;
    function resize() {
      const DPR = Math.min(2, window.devicePixelRatio || 1);
      const r = cv.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = W * DPR; cv.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    window.addEventListener("resize", resize);
    resize();

    const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
    const hx = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const rgba = (h: string, a: number) => { const c = hx(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
    const mix = (h1: string, h2: string, t: number) => { const a = hx(h1), b = hx(h2); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(",")})`; };

    function rr(x: number, y: number, w: number, h: number, r: number) {
      ctx.beginPath(); ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }
    function sbtc(cx: number, cy: number, size: number, color: string, alpha: number) {
      ctx.save(); ctx.globalAlpha = alpha;
      const s = size / 78; ctx.translate(cx - size / 2, cy - (71 * s) / 2); ctx.scale(s, s);
      ctx.fillStyle = color; ctx.fill(SBTC); ctx.restore();
    }
    const L = () => ({ yBase: H * 0.46, xEnter: -220, xMatch: W * 0.30, xClarity: W * 0.55, xLedger: W * 0.70, zA: W * 0.42, zB: W * 0.685 });

    function dotgrid() {
      ctx.save(); ctx.fillStyle = rgba(C.s600, 0.13);
      for (let x = 24; x < W; x += 26) for (let y = 24; y < H - 40; y += 26) { ctx.beginPath(); ctx.arc(x, y, 1, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    function zones(A: ReturnType<typeof L>, now: number) {
      const g1 = ctx.createLinearGradient(0, 0, A.zA, 0);
      g1.addColorStop(0, rgba(C.purple, 0.05)); g1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g1; ctx.fillRect(0, 0, A.zA, H);
      const g3 = ctx.createLinearGradient(A.zB, 0, W, 0);
      g3.addColorStop(0, "rgba(0,0,0,0)"); g3.addColorStop(1, rgba(C.orange, 0.06));
      ctx.fillStyle = g3; ctx.fillRect(A.zB, 0, W - A.zB, H);
      ctx.save(); ctx.strokeStyle = rgba(C.s600, 0.25); ctx.setLineDash([2, 8]); ctx.lineWidth = 1;
      [A.zA, A.zB].forEach((x) => { ctx.beginPath(); ctx.moveTo(x, 46); ctx.lineTo(x, H - 66); ctx.stroke(); });
      ctx.restore();
      ctx.save(); ctx.strokeStyle = rgba(C.s800, 0.6); ctx.lineWidth = 1.25; ctx.setLineDash([1, 10]);
      ctx.lineDashOffset = -(now / 24) % 11; ctx.beginPath(); ctx.moveTo(0, A.yBase); ctx.lineTo(W, A.yBase); ctx.stroke(); ctx.restore();
      for (let i = 0; i < 7; i++) { const px = ((now / 16) + i * (W / 7)) % W; ctx.fillStyle = rgba(C.s600, 0.5); ctx.beginPath(); ctx.arc(px, A.yBase, 1.6, 0, 7); ctx.fill(); }
      const heads: [number, string, string, string][] = [
        [A.zA * 0.5, "OFF-CHAIN", "Sign · quote · match", C.mid],
        [(A.zA + A.zB) * 0.5, "CLARITY", "Verify · settle", C.s400],
        [(A.zB + W) * 0.5, "BITCOIN", "Anchor · final", C.orange],
      ];
      ctx.save(); ctx.textAlign = "center";
      heads.forEach(([x, t, s, col]) => {
        ctx.font = '11px "DM Mono", monospace';
        const w = ctx.measureText(t).width + 26;
        rr(x - w / 2, 26, w, 24, 12); ctx.fillStyle = rgba(col, 0.10); ctx.fill();
        ctx.strokeStyle = rgba(col, 0.4); ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = col; ctx.fillText(t, x, 42);
        ctx.fillStyle = C.s600; ctx.fillText(s.toUpperCase(), x, H - 30);
      });
      ctx.restore();
    }
    function ticket(x: number, y: number, side: string, alpha: number, scale: number) {
      const w = 176 * scale, h = 120 * scale;
      ctx.save(); ctx.globalAlpha = alpha;
      const acc = side === "BUY" ? C.mid : C.light;
      rr(x - w / 2, y - h / 2, w, h, 10);
      ctx.fillStyle = rgba(C.black, 0.85); ctx.fill();
      ctx.strokeStyle = rgba(acc, 0.7); ctx.lineWidth = 1.3;
      ctx.shadowColor = rgba(acc, 0.35); ctx.shadowBlur = 18; ctx.stroke(); ctx.shadowBlur = 0;
      const lx = x - w / 2, ty = y - h / 2;
      ctx.textAlign = "left";
      ctx.font = `${10 * scale}px "DM Mono", monospace`;
      ctx.fillStyle = C.s500; ctx.fillText("LIMIT ORDER", lx + 14, ty + 20);
      rr(x + w / 2 - 58 * scale, ty + 9, 46 * scale, 18 * scale, 9); ctx.fillStyle = rgba(acc, 0.15); ctx.fill();
      ctx.fillStyle = acc; ctx.fillText(side, x + w / 2 - 50 * scale, ty + 21);
      ctx.strokeStyle = rgba(C.s800, 0.9); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(lx + 14, ty + 32); ctx.lineTo(lx + w - 14, ty + 32); ctx.stroke();
      sbtc(lx + 26, ty + 58, 26 * scale, C.sand, 1);
      ctx.font = `${20 * scale}px "DM Sans", sans-serif`; ctx.fillStyle = C.sand; ctx.fillText("0.250", lx + 46, ty + 64);
      ctx.font = `${10 * scale}px "DM Mono", monospace`; ctx.fillStyle = C.s500; ctx.fillText("sBTC", lx + 46 + 58 * scale, ty + 64);
      ctx.fillStyle = C.s400; ctx.fillText("@ 64,820 USD", lx + 14, ty + 84);
      const sx = lx + w - 30 * scale, sy = ty + h - 26 * scale, sr = 13 * scale;
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fillStyle = rgba(C.purple, 0.18); ctx.fill();
      ctx.strokeStyle = rgba(C.purple, 0.85); ctx.lineWidth = 1.2; ctx.stroke();
      ctx.strokeStyle = C.mid; ctx.lineWidth = 1.5; ctx.beginPath();
      ctx.moveTo(sx - 5 * scale, sy + 1); ctx.lineTo(sx - 1 * scale, sy + 5 * scale); ctx.lineTo(sx + 6 * scale, sy - 4 * scale); ctx.stroke();
      ctx.font = `${9 * scale}px "DM Mono", monospace`; ctx.fillStyle = C.mid; ctx.fillText("SIGNED", lx + 14, sy + 4);
      ctx.strokeStyle = rgba(C.s500, 0.8); ctx.lineWidth = 1; ctx.beginPath();
      ctx.moveTo(lx + 14, sy + 12); ctx.bezierCurveTo(lx + 30, sy + 4, lx + 40, sy + 18, lx + 58, sy + 9); ctx.stroke();
      ctx.restore();
    }
    function fillToken(x: number, y: number, scale: number, alpha: number, glow: number) {
      const s = 58 * scale;
      ctx.save(); ctx.globalAlpha = alpha;
      rr(x - s / 2, y - s / 2, s, s, 12);
      ctx.fillStyle = rgba(C.purple, 0.16); ctx.fill();
      ctx.strokeStyle = C.purple; ctx.lineWidth = 1.8;
      ctx.shadowColor = rgba(C.purple, glow); ctx.shadowBlur = 22; ctx.stroke(); ctx.shadowBlur = 0;
      sbtc(x, y - 3, 34 * scale, C.sand, 1);
      ctx.font = `${9 * scale}px "DM Mono", monospace`; ctx.textAlign = "center"; ctx.fillStyle = C.light;
      ctx.fillText("MATCHED FILL", x, y + s / 2 + 14);
      ctx.restore();
    }
    function panel(A: ReturnType<typeof L>, activeK: number) {
      const w = 190, h = 150, x = A.xClarity - w / 2, y = A.yBase - h / 2;
      ctx.save();
      rr(x, y, w, h, 12); ctx.fillStyle = rgba(C.black, 0.7); ctx.fill();
      ctx.strokeStyle = rgba(C.s400, 0.45); ctx.lineWidth = 1.2; ctx.stroke();
      ctx.textAlign = "left"; ctx.font = '10px "DM Mono", monospace'; ctx.fillStyle = C.s500;
      ctx.fillText("SETTLEMENT.CLAR", x + 16, y + 24);
      ctx.strokeStyle = rgba(C.s800, 0.9); ctx.beginPath(); ctx.moveTo(x + 16, y + 34); ctx.lineTo(x + w - 16, y + 34); ctx.stroke();
      ["SIG VERIFY", "NONCE OK", "PRICE ≤ LIMIT"].forEach((t, i) => {
        const cy = y + 58 + i * 30, on = activeK > (i + 1) / 4;
        ctx.beginPath(); ctx.arc(x + 26, cy, 8, 0, 7);
        ctx.fillStyle = on ? rgba(C.light, 0.2) : rgba(C.s800, 0.4); ctx.fill();
        ctx.strokeStyle = on ? C.light : C.s600; ctx.lineWidth = 1.2; ctx.stroke();
        if (on) { ctx.strokeStyle = C.light; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + 22, cy); ctx.lineTo(x + 25, cy + 3); ctx.lineTo(x + 30, cy - 3); ctx.stroke(); }
        ctx.font = '11px "DM Mono", monospace'; ctx.fillStyle = on ? C.sand : C.s600; ctx.fillText(t, x + 44, cy + 4);
      });
      ctx.restore();
    }
    const BW = 44, BH = 38, BGAP = 18, STEP = BW + BGAP; // 62
    function block(x: number, y: number, color: string, alpha: number, glow: number) {
      ctx.save(); ctx.globalAlpha = alpha;
      rr(x - BW / 2, y - BH / 2, BW, BH, 5);
      ctx.fillStyle = rgba(color, 0.16); ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 1.5;
      if (glow) { ctx.shadowColor = rgba(color, glow); ctx.shadowBlur = 16; }
      ctx.stroke(); ctx.shadowBlur = 0;
      sbtc(x, y, 20, color, 0.95);
      ctx.restore();
    }
    let ledger = 4, settled = 0;
    const prev = [0, 0];
    function maxLedger(A: ReturnType<typeof L>) {
      // Reserve one full STEP slot at the right for the *arriving* block,
      // so the chain never grows into the slot the new block needs.
      // arriving block sits at xLedger + ledger*STEP; its right edge must clear W - 18.
      return Math.max(3, Math.floor((W - 18 - BW / 2 - A.xLedger) / STEP));
    }
    function chain(A: ReturnType<typeof L>) {
      const y = A.yBase;
      for (let i = 0; i < ledger; i++) {
        const x = A.xLedger + i * STEP;
        if (x + BW / 2 > W - 18) break;
        if (i > 0) { ctx.strokeStyle = rgba(C.orange, 0.4); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - BW / 2 - BGAP, y); ctx.lineTo(x - BW / 2, y); ctx.stroke(); }
        const f = 0.35 + 0.6 * (i / Math.max(1, ledger - 1));
        ctx.save(); ctx.globalAlpha = f; block(x, y, C.orange, 1, 0); ctx.restore();
      }
    }
    // Anchor the link to the actual rightmost chain-block edge,
    // not derived from the arriving block's clamped x.
    function chainLink(A: ReturnType<typeof L>, newX: number, alpha: number) {
      const prevRight = A.xLedger + (ledger - 1) * STEP + BW / 2;
      const newLeft = newX - BW / 2;
      if (newLeft <= prevRight + 1) return;
      ctx.save();
      ctx.strokeStyle = rgba(C.orange, alpha);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(prevRight, A.yBase);
      ctx.lineTo(newLeft, A.yBase);
      ctx.stroke();
      ctx.restore();
    }
    function order(p: number, A: ReturnType<typeof L>) {
      const yT = A.yBase - 150, yB = A.yBase + 150;
      if (p < 0.22) {
        const k = ease(clamp(p / 0.22, 0, 1));
        const x = lerp(A.xEnter, A.xMatch, k);
        const cv2 = easeOut(clamp((p - 0.12) / 0.10, 0, 1));
        ticket(x, lerp(yT, A.yBase - 2, cv2), "BUY", clamp(k * 3, 0, 1), 1);
        ticket(x, lerp(yB, A.yBase + 2, cv2), "SELL", clamp(k * 3, 0, 1), 1);
      } else if (p < 0.30) {
        const k = clamp((p - 0.22) / 0.08, 0, 1);
        ctx.save(); ctx.beginPath(); ctx.arc(A.xMatch, A.yBase, 18 + 58 * easeOut(k), 0, 7);
        ctx.fillStyle = rgba(C.purple, 0.28 * (1 - k)); ctx.fill(); ctx.restore();
        const t2 = clamp((p - 0.24) / 0.06, 0, 1);
        ticket(A.xMatch, A.yBase, "BUY", 1 - t2, 1 - 0.15 * t2);
        fillToken(A.xMatch, A.yBase, lerp(0.6, 1, easeOut(k)), easeOut(k), 0.6);
      } else if (p < 0.52) {
        const k = ease(clamp((p - 0.30) / 0.22, 0, 1));
        fillToken(lerp(A.xMatch, A.xClarity, k), A.yBase, 1, 1, 0.5);
      } else if (p < 0.66) {
        const k = clamp((p - 0.52) / 0.14, 0, 1);
        panel(A, k);
        const r = 20 + 26 * easeOut((k % 0.34) / 0.34);
        ctx.save(); ctx.strokeStyle = rgba(C.light, 0.4 * (1 - k)); ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(A.xClarity, A.yBase, r, 0, 7); ctx.stroke(); ctx.restore();
      } else if (p < 0.84) {
        panel(A, 1);
        const k = ease(clamp((p - 0.66) / 0.18, 0, 1));
        const tx = A.xLedger + ledger * STEP;
        block(lerp(A.xClarity, Math.min(tx, W - BW / 2 - 18), k), A.yBase, mix(C.purple, C.s400, 0.5), 1, 0.3);
      } else if (p < 0.93) {
        const k = easeOut(clamp((p - 0.84) / 0.09, 0, 1));
        const x = Math.min(A.xLedger + ledger * STEP, W - BW / 2 - 18);
        chainLink(A, x, 0.65 * k);
        block(x, A.yBase, mix(mix(C.purple, C.s400, 0.5), C.orange, k), 1, 0.6);
      } else {
        const k = clamp((p - 0.93) / 0.07, 0, 1);
        const x = Math.min(A.xLedger + ledger * STEP, W - BW / 2 - 18);
        chainLink(A, x, 0.65);
        block(x, A.yBase, C.orange, 1, 0.4);
        ctx.save(); ctx.globalAlpha = 1 - k; ctx.textAlign = "center";
        ctx.font = '11px "DM Mono", monospace'; ctx.fillStyle = C.orange;
        ctx.fillText("● FINAL", x, A.yBase - 34); ctx.restore();
      }
    }
    const T = 6000, LANES = 2;
    function frame(now: number) {
      const A = L(); ctx.clearRect(0, 0, W, H);
      dotgrid(); zones(A, now); chain(A);
      for (let i = 0; i < LANES; i++) {
        const p = ((now / T) + i / LANES) % 1;
        if (prev[i] > 0.9 && p < 0.1) {
          settled++; countEl.textContent = String(settled);
          ledger = Math.min(ledger + 1, maxLedger(A));
        }
        prev[i] = p; order(p, A);
      }
      raf = requestAnimationFrame(frame);
    }
    if (reduce) {
      const A = L(); dotgrid(); zones(A, 0); chain(A);
      ticket(A.xMatch - 60, A.yBase - 150, "BUY", 1, 1);
      ticket(A.xMatch - 60, A.yBase + 150, "SELL", 1, 1);
      fillToken(A.xMatch + 40, A.yBase, 1, 1, 0.5); panel(A, 1);
      block(A.xLedger - 74, A.yBase, C.orange, 1, 0.5); countEl.textContent = "∞";
    } else {
      raf = requestAnimationFrame(frame);
    }
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  return (
    <section className="block" id="flow">
      <div className="wrap">
        <span className="label accent">How it works</span>
        <h2 style={{ fontSize: "clamp(2rem,4vw,3rem)", lineHeight: 1.08, letterSpacing: "-0.03em", margin: "14px 0 16px" }}>
          Match off-chain. Settle on Bitcoin.
        </h2>
        <p className="hiw-sub">
          The matcher never touches funds — it only proposes batches. Every transfer
          is gated by your signature and your limit price on-chain, then anchored to Bitcoin.
        </p>

        <div className="stage">
          <div className="stage-head">
            <span>Cycle <span className="v">≈ 5s</span></span>
            <span>Settled <span className="v" ref={countRef}>0</span></span>
            <span>Status <span className="o">Bitcoin-final</span></span>
          </div>
          <canvas ref={canvasRef} />
          <div className="stage-foot">
            Escape hatch — if the matcher goes dark, anyone can withdraw their vault balance directly on-chain.
          </div>
        </div>

        <div className="legend">
          <span><i style={{ background: "#9985FF" }} />Signed order ticket</span>
          <span><i style={{ background: "#765BFF" }} />Matched fill</span>
          <span><i style={{ background: "#B7B4B0" }} />Clarity verify</span>
          <span><i style={{ background: "#FD9D41" }} />Bitcoin-final block</span>
        </div>
      </div>
    </section>
  );
}
