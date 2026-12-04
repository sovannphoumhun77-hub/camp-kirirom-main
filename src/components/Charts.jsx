export function RevenueLineChart({ data }) {
  const safeData = data.length > 0 ? data : [
    { label: 'Mon', value: 0 },
    { label: 'Tue', value: 0 },
    { label: 'Wed', value: 0 },
  ];
  const width = 520;
  const height = 180;
  const pad = 28;
  const maxVal = Math.max(...safeData.map((d) => d.value), 100);

  const points = safeData.map((d, i) => {
    const x =
      safeData.length === 1
        ? width / 2
        : pad + (i * (width - pad * 2)) / (safeData.length - 1);
    const y = height - pad - (d.value / maxVal) * (height - pad * 2);
    return { x, y, ...d };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
  const area = `${pad},${height - pad} ${polyline} ${points[points.length - 1].x},${height - pad}`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 190 }}>
      <defs>
        <linearGradient id="romdoulArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b6d46" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#1b6d46" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <line x1={pad} y1={height - pad} x2={width - pad} y2={height - pad} stroke="#e8e1dd" />
      <polygon points={area} fill="url(#romdoulArea)" />
      <polyline fill="none" stroke="#1b6d46" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={polyline} />
      {points.map((p, idx) => (
        <g key={idx}>
          <circle cx={p.x} cy={p.y} r="4.5" fill="#2d9d67" stroke="#fff" strokeWidth="2" />
          <text x={p.x} y={height - 8} textAnchor="middle" fontSize="10" fill="#7d6f69">
            {p.label}
          </text>
          <text x={p.x} y={p.y - 9} textAnchor="middle" fontSize="10" fontWeight="600" fill="#2a211d">
            ${p.value}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function DonutPieChart({ items, prefix = "$" }) {
  const total = items.reduce((s, i) => s + i.value, 0);
  const colors = ['#1b6d46', '#2d9d67', '#52b788', '#16804b', '#3b82f6'];
  let cumulative = 0;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'wrap' }}>
      <svg width="140" height="140" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#efeae7" strokeWidth="4" />
        {total > 0 &&
          items.map((item, idx) => {
            const pct = (item.value / total) * 100;
            const dashArray = `${pct} ${100 - pct}`;
            const dashOffset = 25 - cumulative;
            cumulative += pct;
            return (
              <circle
                key={item.label}
                cx="18"
                cy="18"
                r="15.915"
                fill="none"
                stroke={colors[idx % colors.length]}
                strokeWidth="4"
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
              />
            );
          })}
        <text x="18" y="19.5" textAnchor="middle" fontSize="4.2" fontWeight="700" fill="#2a211d">
          {prefix}{total.toFixed(0)}
        </text>
      </svg>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
        {items.map((item, idx) => (
          <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: colors[idx % colors.length] }} />
              {item.label}
            </span>
            <strong>{prefix}{prefix ? item.value.toFixed(2) : item.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
