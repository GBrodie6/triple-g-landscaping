import { Mower } from "./LawnScan";

const ROWS = Array.from({ length: 11 }, (_, i) => i);
const TREES = [[92, 104, 46], [150, 70, 34], [548, 86, 50], [586, 168, 36], [560, 548, 48], [70, 560, 42], [134, 586, 30]];

/** A made-up lot, drawn, for before an address is typed. Not a real house. */
export default function Sample({ busy }: { busy: boolean }) {
  return (
    <div className="scan-sample" data-busy={busy || undefined} aria-hidden="true">
      <svg viewBox="0 0 640 640">
        <rect width="640" height="640" fill="#35502a" />
        <path d="M0 600h640v40H0z" fill="#8d9190" /><path d="M0 619h640" stroke="#e9e6d6" strokeWidth="3" strokeDasharray="26 22" />
        <g clipPath="url(#sample-lot)">
          {ROWS.map((i) => <rect key={i} x="110" y={80 + i * 44} width="440" height="44" fill={i % 2 ? "#8fc25a" : "#74a944"} className="sample-row" style={{ "--i": i, "--way": i % 2 ? "100%" : "0%" } as React.CSSProperties} />)}
        </g>
        <clipPath id="sample-lot"><path d="M118 88 546 80 552 560 110 564Z" /></clipPath>
        <path d="M404 600V404h58v196z" fill="#a3a5a2" />
        <g>
          <path d="M214 250h226v150H214z" fill="#55606b" /><path d="M214 250h226l-113 75z" fill="#6b7783" /><path d="M214 400h226l-113-75z" fill="#4a545e" />
          <path d="M392 320h78v92h-78z" fill="#5d6873" /><path d="M392 320h78l-39 46z" fill="#73808c" />
        </g>
        {TREES.map(([x, y, r]) => <g key={`${x}-${y}`}><circle cx={x + 6} cy={y + 8} r={r} fill="#1d3016" opacity="0.5" /><circle cx={x} cy={y} r={r} fill="#456b33" /><circle cx={x - r * 0.25} cy={y - r * 0.25} r={r * 0.6} fill="#557f3e" /></g>)}
        <path d="M104 74 558 66 566 590 96 594Z" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="14 11" />
      </svg>
      <div className="sample-mower"><Mower /></div>
    </div>
  );
}
