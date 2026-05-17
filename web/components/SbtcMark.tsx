import { SBTC_PATH } from "@/lib/sbtc";

export default function SbtcMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 78 71" aria-hidden="true">
      <path d={SBTC_PATH} />
    </svg>
  );
}
