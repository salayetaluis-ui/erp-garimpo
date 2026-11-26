// Gráficos em SVG puro (renderizados no servidor)
export function AreaChart({ data, labels, unit = "t", w = 340, h = 130 }: { data: number[]; labels: string[]; unit?: string; w?: number; h?: number }) {
  const padL = 34, padB = 22, padT = 18;
  const mx = Math.max(...data, 1) * 1.12;
  const raw = mx / 3, mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const tick = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((v) => v >= raw) ?? raw;
  const ticks = [0, tick, tick * 2, tick * 3];
  const top = ticks[3];
  const X = (i: number) => padL + (i / (data.length - 1 || 1)) * (w - padL - 12);
  const Y = (v: number) => padT + (1 - v / top) * (h - padT - padB);
  const line = data.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join("");
  const last = data.length - 1;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
      <defs><linearGradient id="ac" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e11d2e" stopOpacity=".55" /><stop offset="1" stopColor="#e11d2e" stopOpacity="0.02" /></linearGradient></defs>
      {ticks.map((t) => (
        <g key={t}><line x1={padL} x2={w - 8} y1={Y(t)} y2={Y(t)} stroke="#222227" /><text x={padL - 6} y={Y(t) + 3.5} fontSize="9.5" fill="#d4d4d8" textAnchor="end">{t} {unit}</text></g>
      ))}
      <path d={`${line}L${X(last)} ${Y(0)}L${X(0)} ${Y(0)}z`} fill="url(#ac)" />
      <path d={line} fill="none" stroke="#ff2d3f" strokeWidth="2" />
      {data.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r={i === last ? 3.6 : 2.6} fill={i === last ? "#fff" : "#ff2d3f"} stroke={i === last ? "#ff2d3f" : "none"} strokeWidth="2" />)}
      <g transform={`translate(${Math.min(X(last) - 22, w - 52)} ${Math.max(Y(data[last]) - 24, 0)})`}><rect width="40" height="17" rx="3" fill="#fff" /><text x="20" y="12.5" fontSize="10.5" fontWeight="700" textAnchor="middle" fill="#111">{data[last]} {unit}</text></g>
      {labels.map((l, i) => <text key={i} x={X(i)} y={h - 5} fontSize="9.5" fill="#d4d4d8" textAnchor="middle">{l}</text>)}
    </svg>
  );
}

export function Bars({ data, labels, w = 260, h = 140 }: { data: number[]; labels: string[]; w?: number; h?: number }) {
  const mx = Math.max(...data, 1);
  const bw = (w - 10) / data.length;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
      {data.map((v, i) => {
        const bh = (v / mx) * (h - 46);
        return (
          <g key={i}>
            <rect x={5 + i * bw + bw * 0.18} y={h - 22 - bh} width={bw * 0.64} height={bh} fill="url(#bg)" rx="2" />
            <text x={5 + i * bw + bw / 2} y={h - 28 - bh} fontSize="12" fontWeight="700" textAnchor="middle" fill="#fff">{v}</text>
            <text x={5 + i * bw + bw / 2} y={h - 6} fontSize="11" textAnchor="middle" fill="#d4d4d8">{labels[i]}</text>
          </g>
        );
      })}
      <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff2d3f" /><stop offset="1" stopColor="#a3101b" /></linearGradient></defs>
    </svg>
  );
}
