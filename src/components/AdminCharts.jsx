"use client";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";

const GOLD = "#c2951f";
const ORANGE = "#ea580c";
const GRID = "#f3ecdb";

export function TrendChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={GOLD} stopOpacity={0.35} />
            <stop offset="100%" stopColor={GOLD} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "#6f6450", fontSize: 12 }} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#6f6450", fontSize: 12 }} />
        <Tooltip contentStyle={{ borderRadius: 12, borderColor: "#ebd48c", background: "#fffdf8" }} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        <Area type="monotone" dataKey="products" name="Products registered" stroke={GOLD} strokeWidth={2.5} fill="url(#gGold)" />
        <Area type="monotone" dataKey="claims" name="Claims submitted" stroke={ORANGE} strokeWidth={2} fill="transparent" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function BarList({ data }) {
  if (!data.length) return <p className="py-10 text-center text-sm text-muted">No data yet.</p>;
  return (
    <ResponsiveContainer width="100%" height={Math.max(160, data.length * 40)}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis type="category" dataKey="name" width={140} tickLine={false} axisLine={false} tick={{ fill: "#3f2f0d", fontSize: 12 }} />
        <Tooltip cursor={{ fill: "#fbf6e6" }} contentStyle={{ borderRadius: 12, borderColor: "#ebd48c", background: "#fffdf8" }} />
        <Bar dataKey="value" name="Claims" radius={[0, 6, 6, 0]} barSize={18}>
          {data.map((_, i) => <Cell key={i} fill={i === 0 ? ORANGE : GOLD} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
