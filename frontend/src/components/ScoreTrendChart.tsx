"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";

interface Props {
  data: { label: string; band: number; target: number; section: string; title: string }[];
  targetBand: number;
}

export default function ScoreTrendChart({ data, targetBand }: Props) {
  if (!data || data.length === 0) {
    return (
      <div className="h-52 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 flex flex-col items-center justify-center text-center px-6">
        <p className="text-sm font-semibold text-slate-700">No scores logged yet</p>
        <p className="text-xs text-muted mt-1 max-w-xs">
          Complete your first BBC Listening, Reading, Writing, or Full Mock session to unlock your live Band 8.0 trajectory.
        </p>
      </div>
    );
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="bandFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#4338CA" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#4338CA" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
          <YAxis domain={[4, 9]} ticks={[4, 5, 6, 7, 8, 9]} tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #E2E8F0",
              boxShadow: "0 10px 24px -10px rgba(15,23,42,0.18)",
              fontSize: 12,
            }}
            formatter={(value: number | string) => [`Band ${value}`, "Score"]}
          />
          <ReferenceLine
            y={targetBand}
            stroke="#059669"
            strokeDasharray="5 4"
            strokeWidth={1.8}
            label={{ value: `Target ${targetBand.toFixed(1)}`, position: "insideTopRight", fill: "#059669", fontSize: 11, fontWeight: 700 }}
          />
          <Area
            type="monotone"
            dataKey="band"
            stroke="#4338CA"
            strokeWidth={2.5}
            fill="url(#bandFill)"
            dot={{ r: 4, fill: "#4338CA", strokeWidth: 2, stroke: "#fff" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
