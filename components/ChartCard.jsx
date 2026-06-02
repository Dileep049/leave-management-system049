import React from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';

export default function ChartCard({
  title,
  subtitle,
  type = 'bar', // 'bar', 'line', 'donut'
  data = [],
  className = ''
}) {
  // Render clean bar chart using SVG
  const renderBarChart = () => {
    if (!data || data.length === 0) return renderEmptyState();

    const maxVal = Math.max(...data.map(d => d.value), 1);
    const height = 180;
    const padding = 24;
    const chartHeight = height - padding * 2;
    const barWidth = 32;
    const gap = 20;

    return (
      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${data.length * (barWidth + gap) + padding * 2} ${height}`} className="w-full min-w-[280px]">
          {/* Grids */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
            const y = padding + chartHeight * (1 - ratio);
            return (
              <g key={idx}>
                <line
                  x1={padding}
                  y1={y}
                  x2={data.length * (barWidth + gap) + padding}
                  y2={y}
                  stroke="#e2e8f0"
                  className="dark:stroke-slate-700/50"
                  strokeDasharray="4 4"
                />
                <text
                  x={padding - 5}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="9"
                  fill="#94a3b8"
                  className="font-medium"
                >
                  {Math.round(ratio * maxVal)}
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {data.map((item, idx) => {
            const barHeight = (item.value / maxVal) * chartHeight;
            const x = padding + idx * (barWidth + gap) + gap / 2;
            const y = padding + chartHeight - barHeight;

            return (
              <g key={idx} className="group cursor-pointer">
                {/* Gradient Definition */}
                <defs>
                  <linearGradient id={`indigo-grad-${idx}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#4f46e5" />
                  </linearGradient>
                </defs>
                {/* Bar Rect */}
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(barHeight, 4)}
                  rx="6"
                  fill={`url(#indigo-grad-${idx})`}
                  className="transition-all duration-300 group-hover:opacity-85"
                />
                {/* Value Hover Label */}
                <text
                  x={x + barWidth / 2}
                  y={y - 6}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="bold"
                  fill="#4f46e5"
                  className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 dark:fill-indigo-400"
                >
                  {item.value}
                </text>
                {/* Axis Label */}
                <text
                  x={x + barWidth / 2}
                  y={height - 4}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#64748b"
                  className="dark:fill-slate-400 font-medium"
                >
                  {item.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  // Render clean line chart using SVG
  const renderLineChart = () => {
    if (!data || data.length === 0) return renderEmptyState();

    const maxVal = Math.max(...data.map(d => d.value), 1);
    const height = 180;
    const width = 500;
    const padding = 30;
    
    const chartHeight = height - padding * 2;
    const chartWidth = width - padding * 2;

    const points = data.map((d, idx) => {
      const x = padding + (idx / (data.length - 1)) * chartWidth;
      const y = padding + chartHeight - (d.value / maxVal) * chartHeight;
      return { x, y, label: d.label, value: d.value };
    });

    const pathD = points.reduce((acc, p, idx) => {
      return idx === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
    }, '');

    const areaD = `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

    return (
      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[320px]">
          <defs>
            <linearGradient id="area-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grids */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
            const y = padding + chartHeight * (1 - ratio);
            return (
              <g key={idx}>
                <line
                  x1={padding}
                  y1={y}
                  x2={width - padding}
                  y2={y}
                  stroke="#e2e8f0"
                  className="dark:stroke-slate-700/50"
                  strokeDasharray="4 4"
                />
                <text
                  x={padding - 6}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="9"
                  fill="#94a3b8"
                  className="font-medium"
                >
                  {Math.round(ratio * maxVal)}
                </text>
              </g>
            );
          })}

          {/* Shaded Area */}
          <path d={areaD} fill="url(#area-grad)" />

          {/* Path Line */}
          <path
            d={pathD}
            fill="none"
            stroke="#4f46e5"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="dark:stroke-indigo-500"
          />

          {/* Dots & Labels */}
          {points.map((p, idx) => (
            <g key={idx} className="group cursor-pointer">
              <circle
                cx={p.x}
                cy={p.y}
                r="4"
                fill="#ffffff"
                stroke="#4f46e5"
                strokeWidth="2.5"
                className="transition-all group-hover:r-6 dark:stroke-indigo-400 dark:fill-slate-800"
              />
              <text
                x={p.x}
                y={p.y - 8}
                textAnchor="middle"
                fontSize="10"
                fontWeight="bold"
                fill="#4f46e5"
                className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 dark:fill-indigo-400"
              >
                {p.value}
              </text>
              <text
                x={p.x}
                y={height - 6}
                textAnchor="middle"
                fontSize="9"
                fill="#64748b"
                className="dark:fill-slate-400 font-medium"
              >
                {p.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  };

  // Render clean donut chart using SVG
  const renderDonutChart = () => {
    if (!data || data.length === 0) return renderEmptyState();

    const total = data.reduce((acc, d) => acc + d.value, 0);
    const size = 160;
    const center = size / 2;
    const radius = 50;
    const strokeWidth = 14;
    const circumference = 2 * Math.PI * radius;
    
    let accumulatedAngle = 0;

    const colors = [
      'stroke-indigo-500 dark:stroke-indigo-400',
      'stroke-emerald-500 dark:stroke-emerald-400',
      'stroke-amber-500 dark:stroke-amber-400',
      'stroke-rose-500 dark:stroke-rose-400',
      'stroke-sky-500 dark:stroke-sky-400'
    ];

    const fills = [
      'bg-indigo-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-sky-500'
    ];

    return (
      <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-2">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          {/* Base circle background */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="transparent"
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
            className="dark:stroke-slate-700/50"
          />

          {data.map((item, idx) => {
            if (item.value === 0 || total === 0) return null;
            const percentage = item.value / total;
            const strokeDashoffset = circumference - percentage * circumference;
            const rotation = accumulatedAngle;
            accumulatedAngle += percentage * 360;

            return (
              <circle
                key={idx}
                cx={center}
                cy={center}
                r={radius}
                fill="transparent"
                className={`transition-all duration-500 cursor-pointer ${colors[idx % colors.length]}`}
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform={`rotate(${rotation} ${center} ${center})`}
              />
            );
          })}
        </svg>

        {/* Legend */}
        <div className="flex flex-col space-y-2.5">
          {data.map((item, idx) => {
            const pct = total > 0 ? ((item.value / total) * 100).toFixed(0) : '0';
            return (
              <div key={idx} className="flex items-center space-x-3 text-xs">
                <span className={`w-3 h-3 rounded-full shrink-0 ${fills[idx % fills.length]}`} />
                <span className="font-semibold text-slate-700 dark:text-slate-300 w-24 truncate">
                  {item.label}
                </span>
                <span className="text-slate-400 font-medium">
                  {item.value} ({pct}%)
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <BarChart3 className="w-10 h-10 text-slate-300 dark:text-slate-600 mb-2" />
      <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
        No analytical data to display
      </p>
    </div>
  );

  return (
    <div className={`bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center">
            <TrendingUp className="w-4 h-4 mr-1.5 text-indigo-500" />
            {title}
          </h4>
          {subtitle && (
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 font-medium">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {type === 'bar' && renderBarChart()}
      {type === 'line' && renderLineChart()}
      {type === 'donut' && renderDonutChart()}
    </div>
  );
}
