"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { upgradeImpact } from "@/lib/mockData";

const colors = ["#1d4ed8", "#0ea5e9", "#14b8a6", "#22c55e", "#8b5cf6"];

export default function UpgradeImpactChart() {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer>
        <PieChart>
          <Pie data={upgradeImpact} dataKey="impact" nameKey="item" outerRadius={120} label>
            {upgradeImpact.map((_, index) => (
              <Cell key={index} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}