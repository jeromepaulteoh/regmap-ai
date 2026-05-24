"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { INDICATORS } from "@/lib/rdtii";
import { GAPS } from "@/lib/mock-data";

const STATUS_VALUE = {
  compliant: 1,
  partial: 0.55,
  gap: 0.18,
  "not-addressed": 0,
} as const;

export function CoverageBars() {
  // For each indicator, compute average coverage across the 4 jurisdictions
  const data = INDICATORS.map((ind) => {
    const rows = GAPS.filter((g) => g.indicatorId === ind.id);
    const sg = rows.find((r) => r.jurisdiction === "SG")?.status ?? "not-addressed";
    const vn = rows.find((r) => r.jurisdiction === "VN")?.status ?? "not-addressed";
    const id = rows.find((r) => r.jurisdiction === "ID")?.status ?? "not-addressed";
    const th = rows.find((r) => r.jurisdiction === "TH")?.status ?? "not-addressed";
    return {
      name: ind.id,
      title: ind.short,
      SG: STATUS_VALUE[sg] * 100,
      VN: STATUS_VALUE[vn] * 100,
      ID: STATUS_VALUE[id] * 100,
      TH: STATUS_VALUE[th] * 100,
    };
  });

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer>
        <BarChart data={data} barCategoryGap={18}>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: "#8a99b3", fontSize: 11 }}
            axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#8a99b3", fontSize: 11 }}
            axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
            tickLine={false}
            domain={[0, 100]}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
            contentStyle={{
              background: "#0d1730",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 8,
              fontSize: 12,
              color: "#e6edf7",
            }}
            formatter={(v) => `${Math.round(Number(v))}%`}
          />
          <Legend
            wrapperStyle={{ fontSize: 11, color: "#8a99b3", paddingTop: 8 }}
            iconType="circle"
          />
          <Bar dataKey="SG" stackId="a" fill="#3b82f6" />
          <Bar dataKey="VN" stackId="b" fill="#f59e0b" />
          <Bar dataKey="ID" stackId="c" fill="#10b981" />
          <Bar dataKey="TH" stackId="d" fill="#a78bfa" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
