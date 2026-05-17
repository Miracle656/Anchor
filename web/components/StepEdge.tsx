"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Stepped section divider with truly circular rounded corners.
 *
 * Measures its container width via ResizeObserver and renders the path with
 * absolute pixel coordinates, so the arcs are real quarter-circles (no
 * preserveAspectRatio stretching).
 *
 * Renders absolutely at the TOP of its parent (parent must be
 * `position: relative`). The SVG fills the area ABOVE the steps with `fill`
 * — set it to the color of the section *above* this one; the parent's own
 * bg fills the rest, producing the visible step boundary.
 */
export default function StepEdge({
  fill,
  height = 84,
  midY = 44,
  r = 20,
}: {
  fill: string;
  height?: number;
  midY?: number;
  r?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(1440);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setW(Math.round(el.getBoundingClientRect().width));
    const ro = new ResizeObserver((entries) => {
      const cr = entries[0].contentRect;
      setW(Math.round(cr.width));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // step columns at 52% and 78% of measured width, in absolute px
  const x1 = Math.round(w * 0.78);
  const x2 = Math.round(w * 0.52);

  const d = [
    "M 0 0",
    `L ${x1 - r} 0`,
    `A ${r} ${r} 0 0 1 ${x1} ${r}`,         // convex
    `L ${x1} ${midY - r}`,
    `A ${r} ${r} 0 0 0 ${x1 - r} ${midY}`,  // concave
    `L ${x2 + r} ${midY}`,
    `A ${r} ${r} 0 0 1 ${x2} ${midY + r}`,  // convex
    `L ${x2} ${height - r}`,
    `A ${r} ${r} 0 0 0 ${x2 - r} ${height}`, // concave
    `L 0 ${height}`,
    "Z",
  ].join(" ");

  return (
    <div
      ref={ref}
      aria-hidden
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      <svg width={w} height={height} viewBox={`0 0 ${w} ${height}`} style={{ display: "block" }}>
        <path d={d} fill={fill} />
      </svg>
    </div>
  );
}
