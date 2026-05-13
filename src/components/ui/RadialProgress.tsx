interface RadialProgressProps {
  value: number;
  color: string;
  size?: number;
  strokeWidth?: number;
  label?: string;
}

export default function RadialProgress({
  value,
  color,
  size = 90,
  strokeWidth = 8,
  label = 'Текущий балл',
}: RadialProgressProps) {
  const r = (size - strokeWidth * 2) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  const dash = Math.min(value / 100, 1) * circ;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke="#E2E8F0"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={`${dash} ${circ - dash}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{ transition: 'stroke-dasharray 0.6s ease' }}
      />
      <text
        x={cx} y={cy - 4}
        textAnchor="middle"
        fontSize={size * 0.2}
        fontWeight="700"
        fill="#1E293B"
        fontFamily="inherit"
      >
        {value}%
      </text>
      <text
        x={cx} y={cy + size * 0.14}
        textAnchor="middle"
        fontSize={size * 0.1}
        fill="#94A3B8"
        fontFamily="inherit"
      >
        {label}
      </text>
    </svg>
  );
}
